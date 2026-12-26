import * as THREE from "three";

export interface DragRotationState {
  targetYaw: number;
  targetPitch: number;
  currentYaw: number;
  currentPitch: number;
  isDragging: boolean;
}

export function createDragRotationState(): DragRotationState {
  return {
    targetYaw: 0,
    targetPitch: 0,
    currentYaw: 0,
    currentPitch: 0,
    isDragging: false,
  };
}

/**
 * Smoothly damps current yaw/pitch toward target drag angles inside useFrame.
 */
export function stepDragRotation(
  drag: DragRotationState | undefined,
  delta: number
): { yaw: number; pitch: number } {
  if (!drag) return { yaw: 0, pitch: 0 };
  const alpha = 1 - Math.exp(-Math.min(delta, 0.05) * 12);
  drag.currentYaw = THREE.MathUtils.lerp(
    drag.currentYaw,
    drag.targetYaw,
    alpha
  );
  drag.currentPitch = THREE.MathUtils.lerp(
    drag.currentPitch,
    drag.targetPitch,
    alpha
  );
  return { yaw: drag.currentYaw, pitch: drag.currentPitch };
}

export interface MaterialOpacityRecord {
  material: THREE.Material;
  baseTransparent: boolean;
  baseOpacity: number;
  baseDepthWrite: boolean;
}

/**
 * Collects unique materials from a Three.js scene so opacity can be
 * crossfaded at runtime without mutating memoized render values.
 */
export function collectMaterialRecords(
  root: THREE.Object3D,
  options?: { fixTranslucentGlass?: boolean }
): MaterialOpacityRecord[] {
  const records: MaterialOpacityRecord[] = [];
  const seen = new Set<THREE.Material>();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];

    mats.forEach((mat) => {
      if (seen.has(mat)) return;
      seen.add(mat);

      if (
        options?.fixTranslucentGlass &&
        mat instanceof THREE.MeshStandardMaterial &&
        mat.name.toLowerCase().includes("translucent_glass")
      ) {
        mat.transparent = true;
        mat.opacity = 0.18;
        mat.metalness = 0.08;
        mat.roughness = 0.06;
        mat.depthWrite = false;
        mat.color.set("#11161f");
        mat.envMapIntensity = 0.75;
        mat.needsUpdate = true;
      }

      records.push({
        material: mat,
        baseTransparent: mat.transparent,
        baseOpacity: mat.opacity,
        baseDepthWrite: mat.depthWrite,
      });
    });
  });

  return records;
}

/**
 * Applies a normalized crossfade opacity across all collected materials.
 */
export function applySceneOpacity(
  records: readonly MaterialOpacityRecord[],
  opacity: number
) {
  const fading = opacity < 0.99;
  for (const rec of records) {
    rec.material.transparent = fading || rec.baseTransparent;
    rec.material.opacity = rec.baseOpacity * opacity;
    rec.material.depthWrite = fading ? false : rec.baseDepthWrite;
  }
}

/**
 * Uploads textures and compiles shaders during browser idle time while the
 * model is still hidden, preventing first-frame hitches during scroll transitions.
 */
export function scheduleModelWarmUp(
  gl: THREE.WebGLRenderer,
  scene: THREE.Object3D
): () => void {
  let cancelled = false;

  const runWarmUp = () => {
    if (cancelled) return;
    const seenTextures = new Set<THREE.Texture>();

    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        const std = mat as THREE.MeshStandardMaterial;
        const maps = [
          std.map,
          std.normalMap,
          std.roughnessMap,
          std.metalnessMap,
          std.emissiveMap,
          std.aoMap,
        ];
        for (const tex of maps) {
          if (tex && !seenTextures.has(tex)) {
            seenTextures.add(tex);
            gl.initTexture(tex);
          }
        }
      }
    });
  };

  if (typeof window === "undefined") {
    return () => {
      cancelled = true;
    };
  }

  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(runWarmUp, { timeout: 1200 });
    return () => {
      cancelled = true;
      window.cancelIdleCallback(id);
    };
  }

  const timer = globalThis.setTimeout(runWarmUp, 120);
  return () => {
    cancelled = true;
    globalThis.clearTimeout(timer);
  };
}

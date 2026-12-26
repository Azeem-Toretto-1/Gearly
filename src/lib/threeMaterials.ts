import * as THREE from "three";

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

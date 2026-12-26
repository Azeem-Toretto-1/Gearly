import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const snapshotCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

/**
 * Renders a single studio-lit transparent PNG snapshot of a GLB model
 * using a shared offscreen WebGLRenderer and caches the result.
 */
export async function renderAllModelSnapshots(
  modelPaths: readonly string[]
): Promise<Record<string, string>> {
  const uniquePaths = Array.from(new Set(modelPaths));
  const results: Record<string, string> = {};

  const uncached = uniquePaths.filter((p) => {
    const cached = snapshotCache.get(p);
    if (cached) {
      results[p] = cached;
      return false;
    }
    return true;
  });

  if (uncached.length === 0) return results;

  const size = 160;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(size, size, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.35, 3.2);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight("#ffffff", 1.3);
  const keyLight = new THREE.DirectionalLight("#f5f5f5", 2.4);
  keyLight.position.set(3, 5, 4);
  const rimLight = new THREE.DirectionalLight("#c6ff3d", 1.4);
  rimLight.position.set(-4, 2, -3);
  const fillLight = new THREE.DirectionalLight("#d8e2ff", 1.1);
  fillLight.position.set(-2, -3, 3);
  scene.add(ambient, keyLight, rimLight, fillLight);

  const loader = new GLTFLoader();

  try {
    for (const path of uncached) {
      let promise = inFlightCache.get(path);
      if (!promise) {
        promise = (async () => {
          const gltf = await loader.loadAsync(path);
          const root = gltf.scene;

          // Fix opaque-exported glass on Gaming_PC so internal parts show clearly
          root.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh) || !obj.material) return;
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            mats.forEach((mat) => {
              if (
                mat instanceof THREE.MeshStandardMaterial &&
                mat.name.toLowerCase().includes("translucent_glass")
              ) {
                mat.transparent = true;
                mat.opacity = 0.22;
                mat.metalness = 0.08;
                mat.roughness = 0.08;
                mat.depthWrite = false;
                mat.color.set("#11161f");
                mat.needsUpdate = true;
              }
            });
          });

          const box = new THREE.Box3().setFromObject(root);
          const center = new THREE.Vector3();
          const dim = new THREE.Vector3();
          box.getCenter(center);
          box.getSize(dim);

          const maxDim = Math.max(dim.x, dim.y, dim.z) || 1;
          const scale = 1.65 / maxDim;

          const holder = new THREE.Group();
          root.position.sub(center);
          holder.add(root);
          holder.scale.setScalar(scale);
          holder.rotation.set(0.22, -0.52, 0);

          scene.add(holder);
          renderer.render(scene, camera);
          const dataUrl = renderer.domElement.toDataURL("image/png");
          scene.remove(holder);

          snapshotCache.set(path, dataUrl);
          return dataUrl;
        })();
        inFlightCache.set(path, promise);
      }

      try {
        results[path] = await promise;
      } catch {
        // Skip failed model without breaking the marquee
      } finally {
        inFlightCache.delete(path);
      }
    }
  } finally {
    renderer.dispose();
  }

  return results;
}

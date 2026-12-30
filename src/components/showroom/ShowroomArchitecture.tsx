"use client";

import { memo, Suspense, useEffect, useMemo, useRef } from "react";
import { Text, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  RAINBOW_SPECTRUM,
  SHOWROOM_COLORS,
  SHOWROOM_LAYOUT,
  SHOWROOM_PROP_ASSETS,
} from "@/config/showroom";

interface ShowroomPropProps {
  url: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Target largest dimension in meters */
  targetSize: number;
  /** Optional wall-art optimization: double-sided artwork, computed normals, clear glass */
  isWallArt?: boolean;
}

const ShowroomProp = memo(function ShowroomProp({
  url,
  position,
  rotation = [0, 0, 0],
  targetSize,
  isWallArt = false,
}: ShowroomPropProps) {
  const { scene } = useGLTF(url);

  const { cloned, scale, offset, ownedMaterials } = useMemo(() => {
    const c = scene.clone(true);
    const clonedMats: THREE.Material[] = [];

    if (isWallArt) {
      c.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        if (obj.geometry && !obj.geometry.attributes.normal) {
          obj.geometry.computeVertexNormals();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const nextMats = mats.map((m) => {
          if (!(m instanceof THREE.MeshStandardMaterial)) return m;
          const cloneMat = m.clone();
          clonedMats.push(cloneMat);
          cloneMat.side = THREE.DoubleSide;
          // Reduce murky glass tint (mat24/mat25) so actual artwork colours remain vivid
          if (cloneMat.transparent && cloneMat.opacity <= 0.5) {
            cloneMat.opacity = 0.08;
            cloneMat.depthWrite = false;
          } else {
            // Subtle self-lit balance so wall art reads clearly on dark obsidian gallery walls
            cloneMat.emissive.copy(cloneMat.color);
            cloneMat.emissiveIntensity = 0.38;
            cloneMat.roughness = 0.6;
            cloneMat.metalness = 0.05;
          }
          cloneMat.needsUpdate = true;
          return cloneMat;
        });
        obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
      });
    }

    // Apply rotation to a temporary wrapper so Box3 computes post-rotation floor bounds
    const wrapper = new THREE.Group();
    wrapper.rotation.set(rotation[0], rotation[1], rotation[2]);
    wrapper.add(c);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const s = targetSize / maxDim;

    return {
      cloned: c,
      scale: s,
      offset: [-center.x * s, -box.min.y * s, -center.z * s] as [
        number,
        number,
        number,
      ],
      ownedMaterials: clonedMats,
    };
  }, [scene, targetSize, rotation, isWallArt]);

  useEffect(() => {
    return () => {
      for (const mat of ownedMaterials) mat.dispose();
    };
  }, [ownedMaterials]);

  return (
    <group position={position}>
      <group position={offset} scale={scale} rotation={rotation}>
        <primitive object={cloned} />
      </group>
    </group>
  );
});

// Note: Wall Art 01–06 GLBs have their artwork planes facing local -Z.
// Left wall (x = -6.08) uses Y rotation -PI/2 so local -Z faces +X (into showroom).
// Right wall (x = +6.08) uses Y rotation +PI/2 so local -Z faces -X (into showroom).
const GALLERY_PAINTINGS: Array<{
  url: string;
  position: [number, number, number];
  rotation: [number, number, number];
  targetSize: number;
}> = [
  {
    url: SHOWROOM_PROP_ASSETS.wallArt01,
    position: [-6.08, 1.15, -17],
    rotation: [0, -Math.PI / 2, 0],
    targetSize: 2.4,
  },
  {
    url: SHOWROOM_PROP_ASSETS.wallArt02,
    position: [6.08, 1.15, -29],
    rotation: [0, Math.PI / 2, 0],
    targetSize: 2.4,
  },
  {
    url: SHOWROOM_PROP_ASSETS.wallArt03,
    position: [-6.08, 1.15, -41],
    rotation: [0, -Math.PI / 2, 0],
    targetSize: 2.4,
  },
  {
    url: SHOWROOM_PROP_ASSETS.wallArt04,
    position: [6.08, 1.15, -53],
    rotation: [0, Math.PI / 2, 0],
    targetSize: 2.4,
  },
  {
    url: SHOWROOM_PROP_ASSETS.wallArt05,
    position: [-6.08, 1.15, -65],
    rotation: [0, -Math.PI / 2, 0],
    targetSize: 2.4,
  },
  {
    url: SHOWROOM_PROP_ASSETS.wallArt06,
    position: [6.08, 1.15, -77],
    rotation: [0, Math.PI / 2, 0],
    targetSize: 2.4,
  },
];

/**
 * Luxury dark architectural showroom interior:
 * - Polished dark obsidian floor & angled wall alcoves
 * - Functional reception desk (monitor, keyboard, mouse, phone, tissue box, calendar, chair, bin)
 * - Lounge area (blue sofa, glass coffee table with laptop, rectangular rug)
 * - Supplied Wall Art paintings, Ceiling Lights, Floor Lamps, Light Icosahedrons, Rugs, Bins & Plants
 * - Final monolithic GEARLY wordmark wall
 */
export interface ShowroomArchitectureProps {
  reducedMotion?: boolean;
}

export const ShowroomArchitecture = memo(function ShowroomArchitecture({
  reducedMotion = false,
}: ShowroomArchitectureProps) {
  const ribMeshRef = useRef<THREE.InstancedMesh>(null);
  const lightStripRef = useRef<THREE.InstancedMesh>(null);
  const wallSlatRef = useRef<THREE.InstancedMesh>(null);

  const floorTextures = useMemo(() => {
    const size = 512;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cctx = colorCanvas.getContext("2d");

    const roughCanvas = document.createElement("canvas");
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rctx = roughCanvas.getContext("2d");

    if (cctx && rctx) {
      // Base dark architectural basalt tone
      cctx.fillStyle = "#0a0c12";
      cctx.fillRect(0, 0, size, size);
      rctx.fillStyle = "#6e6e6e";
      rctx.fillRect(0, 0, size, size);

      // Large-format 2x2 stone panel grid with subtle per-tile tonal variation
      const tiles = 2;
      const tile = size / tiles;
      const colorShades = ["#0c0e15", "#090b10", "#0b0d14", "#0d1018"];
      const roughShades = ["#5e5e5e", "#767676", "#6a6a6a", "#626262"];

      for (let ty = 0; ty < tiles; ty++) {
        for (let tx = 0; tx < tiles; tx++) {
          const idx = ty * tiles + tx;
          cctx.fillStyle = colorShades[idx];
          cctx.fillRect(tx * tile + 2, ty * tile + 2, tile - 4, tile - 4);
          rctx.fillStyle = roughShades[idx];
          rctx.fillRect(tx * tile + 2, ty * tile + 2, tile - 4, tile - 4);

          // Very faint mineral grain lines for luxury slate feel
          cctx.fillStyle = "rgba(255,255,255,0.012)";
          for (let g = 0; g < 6; g++) {
            const gy = ty * tile + 24 + ((idx * 31 + g * 41) % (tile - 48));
            cctx.fillRect(tx * tile + 6, gy, tile - 12, 1);
          }
        }
      }

      // Crisp dark matte recessed grout seams
      cctx.strokeStyle = "#050609";
      cctx.lineWidth = 4;
      rctx.strokeStyle = "#d9d9d9";
      rctx.lineWidth = 5;
      for (let i = 0; i <= tiles; i++) {
        const pos = i * tile;
        cctx.beginPath();
        cctx.moveTo(pos, 0);
        cctx.lineTo(pos, size);
        cctx.moveTo(0, pos);
        cctx.lineTo(size, pos);
        cctx.stroke();

        rctx.beginPath();
        rctx.moveTo(pos, 0);
        rctx.lineTo(pos, size);
        rctx.moveTo(0, pos);
        rctx.lineTo(size, pos);
        rctx.stroke();
      }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(5, 26);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(5, 26);
    roughnessMap.anisotropy = 4;

    return { map, roughnessMap };
  }, []);

  useEffect(() => {
    return () => {
      floorTextures.map.dispose();
      floorTextures.roughnessMap.dispose();
    };
  }, [floorTextures]);

  const wordmarkTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 256, 0);
      RAINBOW_SPECTRUM.forEach((color, idx) => {
        grad.addColorStop(idx / RAINBOW_SPECTRUM.length, color);
      });
      grad.addColorStop(1.0, RAINBOW_SPECTRUM[0]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      wordmarkTexture.dispose();
    };
  }, [wordmarkTexture]);

  useFrame(({ clock, camera }) => {
    if (reducedMotion || camera.position.z > -40) return;
    wordmarkTexture.offset.x = -(clock.getElapsedTime() * 0.16) % 1;
  });

  const {
    corridorWidth,
    corridorHeight,
    floorLength,
    floorCenterZ,
    ribCount,
    ribStartZ,
    ribSpacingZ,
    wordmarkWallZ,
  } = SHOWROOM_LAYOUT;

  const ribMatrices = useMemo(() => {
    const dummy = new THREE.Object3D();
    const list: THREE.Matrix4[] = [];
    for (let i = 0; i < ribCount; i++) {
      dummy.position.set(0, corridorHeight - 0.16, ribStartZ - i * ribSpacingZ);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      list.push(dummy.matrix.clone());
    }
    return list;
  }, [corridorHeight, ribCount, ribSpacingZ, ribStartZ]);

  const stripMatrices = useMemo(() => {
    const dummy = new THREE.Object3D();
    const list: THREE.Matrix4[] = [];
    for (let i = 0; i < ribCount; i++) {
      dummy.position.set(0, corridorHeight - 0.31, ribStartZ - i * ribSpacingZ);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      list.push(dummy.matrix.clone());
    }
    return list;
  }, [corridorHeight, ribCount, ribSpacingZ, ribStartZ]);

  // Instanced vertical architectural wall slats lining wide bays outside painting niches
  const wallSlatMatrices = useMemo(() => {
    const dummy = new THREE.Object3D();
    const list: THREE.Matrix4[] = [];
    const halfWallX = corridorWidth / 2 - 0.16;
    for (let z = -3; z >= -89; z -= 1.2) {
      for (const side of [-1, 1]) {
        const isBehindPainting = GALLERY_PAINTINGS.some(
          (art) =>
            Math.sign(art.position[0]) === side &&
            Math.abs(art.position[2] - z) < 2.2
        );
        if (isBehindPainting) continue;
        dummy.position.set(side * halfWallX, corridorHeight / 2, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        list.push(dummy.matrix.clone());
      }
    }
    return list;
  }, [corridorWidth, corridorHeight]);

  useEffect(() => {
    if (ribMeshRef.current) {
      ribMatrices.forEach((m, idx) => ribMeshRef.current!.setMatrixAt(idx, m));
      ribMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (lightStripRef.current) {
      stripMatrices.forEach((m, idx) =>
        lightStripRef.current!.setMatrixAt(idx, m)
      );
      lightStripRef.current.instanceMatrix.needsUpdate = true;
    }
    if (wallSlatRef.current) {
      wallSlatMatrices.forEach((m, idx) =>
        wallSlatRef.current!.setMatrixAt(idx, m)
      );
      wallSlatRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [ribMatrices, stripMatrices, wallSlatMatrices]);

  const halfW = corridorWidth / 2;

  return (
    <group name="showroom-architecture">
      {/* Large-format dark architectural basalt floor with controlled reflections */}
      <mesh
        position={[0, 0, floorCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[corridorWidth + 10, floorLength]} />
        <meshStandardMaterial
          map={floorTextures.map}
          roughnessMap={floorTextures.roughnessMap}
          color="#ffffff"
          roughness={0.55}
          metalness={0.42}
        />
      </mesh>

      {/* Subtle architectural floor bay dividers aligned to structural pilasters */}
      {[-11, -23, -35, -47, -59, -71, -83].map((zPos) => (
        <mesh
          key={`floor-div-${zPos}`}
          position={[0, 0.003, zPos]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[corridorWidth - 0.6, 0.04]} />
          <meshStandardMaterial
            color="#202533"
            roughness={0.38}
            metalness={0.68}
          />
        </mesh>
      ))}

      {/* Restrained central corridor guide trim */}
      <mesh position={[-1.45, 0.004, -44]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.02, 88]} />
        <meshBasicMaterial
          color={SHOWROOM_COLORS.white}
          transparent
          opacity={0.18}
        />
      </mesh>
      <mesh position={[1.45, 0.004, -44]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.02, 88]} />
        <meshBasicMaterial
          color={SHOWROOM_COLORS.white}
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Left & right gallery outer walls */}
      <mesh position={[-halfW, corridorHeight / 2, -46]}>
        <boxGeometry args={[0.28, corridorHeight, 94]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.charcoal}
          roughness={0.68}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[halfW, corridorHeight / 2, -46]}>
        <boxGeometry args={[0.28, corridorHeight, 94]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.charcoal}
          roughness={0.68}
          metalness={0.25}
        />
      </mesh>

      {/* Continuous grounded baseboards & upper shadow-gap fascias */}
      {[-1, 1].map((side) => (
        <group key={`wall-trim-${side}`}>
          <mesh position={[side * (halfW - 0.16), 0.14, -46]}>
            <boxGeometry args={[0.08, 0.28, 94]} />
            <meshStandardMaterial
              color={SHOWROOM_COLORS.obsidian}
              roughness={0.34}
              metalness={0.68}
            />
          </mesh>
          <mesh position={[side * (halfW - 0.16), corridorHeight - 0.18, -46]}>
            <boxGeometry args={[0.08, 0.36, 94]} />
            <meshStandardMaterial
              color={SHOWROOM_COLORS.obsidian}
              roughness={0.42}
              metalness={0.55}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced vertical architectural wall slats across wide sections */}
      <instancedMesh
        ref={wallSlatRef}
        args={[undefined, undefined, wallSlatMatrices.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.06, corridorHeight - 0.72, 0.12]} />
        <meshStandardMaterial
          color="#161922"
          roughness={0.52}
          metalness={0.42}
        />
      </instancedMesh>

      {/* Recessed gallery wall panels framing each existing Wall Art painting */}
      {GALLERY_PAINTINGS.map((art, i) => {
        const side = Math.sign(art.position[0]);
        return (
          <group key={`niche-${i}`} position={[side * (halfW - 0.15), 2.35, art.position[2]]}>
            <mesh>
              <boxGeometry args={[0.05, 3.25, 2.85]} />
              <meshStandardMaterial
                color={SHOWROOM_COLORS.obsidian}
                roughness={0.46}
                metalness={0.48}
              />
            </mesh>
            {/* Subtle horizontal architectural top & bottom framing rails */}
            <mesh position={[-side * 0.035, 1.62, 0]}>
              <boxGeometry args={[0.03, 0.04, 2.85]} />
              <meshStandardMaterial
                color="#252a38"
                roughness={0.32}
                metalness={0.72}
              />
            </mesh>
            <mesh position={[-side * 0.035, -1.62, 0]}>
              <boxGeometry args={[0.03, 0.04, 2.85]} />
              <meshStandardMaterial
                color="#252a38"
                roughness={0.32}
                metalness={0.72}
              />
            </mesh>
            {/* Hairline overhead gallery accent wash strip */}
            <mesh position={[-side * 0.042, 1.54, 0]}>
              <boxGeometry args={[0.015, 0.018, 1.6]} />
              <meshBasicMaterial
                color={SHOWROOM_COLORS.white}
                transparent
                opacity={0.52}
              />
            </mesh>
          </group>
        );
      })}

      {/* Layered architectural pilasters with collars & visible rainbow accent grooves */}
      {[-11, -23, -35, -47, -59, -71, -83].map((zPos, i) => {
        const accent = RAINBOW_SPECTRUM[i % RAINBOW_SPECTRUM.length];
        return (
          <group key={`alcove-${zPos}`}>
            {[-1, 1].map((side) => (
              <group
                key={`pilaster-${side}`}
                position={[side * (halfW - 0.35), corridorHeight / 2, zPos]}
                rotation={[0, -side * 0.16, 0]}
              >
                {/* Structural core cladding */}
                <mesh>
                  <boxGeometry args={[0.42, corridorHeight, 2.0]} />
                  <meshStandardMaterial
                    color={SHOWROOM_COLORS.surface}
                    roughness={0.48}
                    metalness={0.48}
                  />
                </mesh>
                {/* Recessed inner vertical fascia panel */}
                <mesh position={[-side * 0.22, 0, 0]}>
                  <boxGeometry args={[0.04, corridorHeight - 0.72, 1.35]} />
                  <meshStandardMaterial
                    color={SHOWROOM_COLORS.obsidian}
                    roughness={0.36}
                    metalness={0.62}
                  />
                </mesh>
                {/* Grounded brushed-metal base collar & upper capital */}
                <mesh position={[-side * 0.02, -corridorHeight / 2 + 0.16, 0]}>
                  <boxGeometry args={[0.48, 0.32, 2.08]} />
                  <meshStandardMaterial
                    color="#1d2230"
                    roughness={0.32}
                    metalness={0.72}
                  />
                </mesh>
                <mesh position={[-side * 0.02, corridorHeight / 2 - 0.16, 0]}>
                  <boxGeometry args={[0.48, 0.32, 2.08]} />
                  <meshStandardMaterial
                    color="#1d2230"
                    roughness={0.32}
                    metalness={0.72}
                  />
                </mesh>
                {/* Visible integrated vertical rainbow accent groove */}
                <mesh position={[-side * 0.25, 0, 0]}>
                  <boxGeometry args={[0.02, 3.8, 0.032]} />
                  <meshBasicMaterial
                    color={accent}
                    transparent
                    opacity={0.72}
                  />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* Dark matte ceiling slab + central coffer recess */}
      <mesh position={[0, corridorHeight, -46]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[corridorWidth, 94]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.obsidian}
          roughness={0.85}
          metalness={0.15}
        />
      </mesh>
      <mesh position={[0, corridorHeight - 0.08, -46]}>
        <boxGeometry args={[5.4, 0.16, 88]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.charcoal}
          roughness={0.6}
          metalness={0.3}
        />
      </mesh>

      {/* Instanced architectural ceiling ribs */}
      <instancedMesh
        ref={ribMeshRef}
        args={[undefined, undefined, ribCount]}
        frustumCulled={false}
      >
        <boxGeometry args={[corridorWidth - 0.3, 0.24, 0.38]} />
        <meshStandardMaterial
          color={SHOWROOM_COLORS.surface}
          roughness={0.45}
          metalness={0.5}
        />
      </instancedMesh>

      {/* Instanced crisp white architectural ceiling light strips */}
      <instancedMesh
        ref={lightStripRef}
        args={[undefined, undefined, ribCount]}
        frustumCulled={false}
      >
        <boxGeometry args={[4.6, 0.03, 0.06]} />
        <meshBasicMaterial color={SHOWROOM_COLORS.white} />
      </instancedMesh>

      {/* Reception, Lounge, Gallery Props & Wall Art */}
      <Suspense fallback={null}>
        {/* Left: Complete Functional Reception Desk */}
        <group position={[-3.75, 0, -6.2]} rotation={[0, 0.38, 0]}>
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.receptionDesk}
            position={[0, 0, 0]}
            targetSize={1.85}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.officeChair}
            position={[0, 0, -0.82]}
            targetSize={1.1}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.deskMonitor}
            position={[0, 0.99, -0.18]}
            targetSize={0.58}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.deskKeyboard}
            position={[-0.06, 0.99, 0.18]}
            targetSize={0.42}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.deskMouse}
            position={[0.25, 0.99, 0.18]}
            targetSize={0.12}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.deskPhone}
            position={[-0.55, 0.99, 0.05]}
            rotation={[0, 0.35, 0]}
            targetSize={0.22}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.tissueBox}
            position={[0.58, 0.99, 0.12]}
            rotation={[0, -0.2, 0]}
            targetSize={0.22}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.calendar}
            position={[0.54, 0.99, -0.2]}
            rotation={[0, -0.4, 0]}
            targetSize={0.24}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.bins}
            position={[-1.08, 0, 0.25]}
            targetSize={0.48}
          />
          <ShowroomProp
            url={SHOWROOM_PROP_ASSETS.rugRound}
            position={[0, 0.012, -0.35]}
            rotation={[-Math.PI / 2, 0, 0]}
            targetSize={2.4}
          />
        </group>

        {/* Right: Blue Sofa & Glass Table with Laptop + Rectangular Rug flat on floor */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.loungeCouch}
          position={[4.15, 0, -6.8]}
          rotation={[0, -Math.PI / 2, 0]}
          targetSize={2.3}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.coffeeTable}
          position={[2.75, 0, -6.8]}
          targetSize={1.15}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.tableLaptop}
          position={[2.75, 0.58, -6.8]}
          rotation={[0, -Math.PI / 2, 0]}
          targetSize={0.5}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.rugRect}
          position={[3.45, 0.012, -6.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          targetSize={3.1}
        />

        {/* Ceiling Lights along Gallery Coffers */}
        {[-7, -22, -37, -52, -67, -82].map((zPos) => (
          <ShowroomProp
            key={`clight-${zPos}`}
            url={SHOWROOM_PROP_ASSETS.ceilingLight}
            position={[0, corridorHeight - 0.52, zPos]}
            targetSize={0.62}
          />
        ))}

        {/* Floor Lamps, Light Icosahedrons & Deeper Bins */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightFloor}
          position={[-4.95, 0, -8.8]}
          targetSize={1.75}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightFloor}
          position={[4.95, 0, -20]}
          targetSize={1.75}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightFloor}
          position={[-4.95, 0, -56]}
          targetSize={1.75}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightIcosahedron}
          position={[4.95, 0, -10.2]}
          targetSize={0.65}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightIcosahedron}
          position={[-4.95, 0, -78]}
          targetSize={0.65}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.bins}
          position={[5.15, 0, -4.9]}
          targetSize={0.48}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.rugRound}
          position={[0, 0.015, -83.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          targetSize={3.6}
        />

        {/* Plant Pots Distributed Naturally Throughout Entrance & Gallery */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[-5.2, 0, -4.4]}
          targetSize={1.7}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[5.2, 0, -4.4]}
          targetSize={1.7}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantLow}
          position={[5.1, 0, -9.2]}
          targetSize={1.15}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[-5.2, 0, -21]}
          targetSize={1.65}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantLow}
          position={[5.2, 0, -33]}
          targetSize={1.15}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[-5.2, 0, -45]}
          targetSize={1.65}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantLow}
          position={[5.2, 0, -57]}
          targetSize={1.15}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[-5.2, 0, -69]}
          targetSize={1.65}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[5.2, 0, -83]}
          targetSize={1.7}
        />

        {/* Ending Area — Symmetrical Luxury Gaming Lounges & Brand Wall Framing */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.ceilingLight}
          position={[0, corridorHeight - 0.52, -88.2]}
          targetSize={0.62}
        />

        {/* Left VIP Lounge (clear of central camera path x in [-2.8, +2.8]) */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.loungeCouch}
          position={[-4.85, 0, -86.6]}
          rotation={[0, Math.PI / 2, 0]}
          targetSize={2.25}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.coffeeTable}
          position={[-3.45, 0, -86.6]}
          targetSize={1.08}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.tableLaptop}
          position={[-3.45, 0.544, -86.6]}
          rotation={[0, Math.PI / 2, 0]}
          targetSize={0.48}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.rugRect}
          position={[-4.15, 0.012, -86.6]}
          rotation={[-Math.PI / 2, 0, 0]}
          targetSize={2.95}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantLow}
          position={[-5.2, 0, -84.2]}
          targetSize={1.1}
        />

        {/* Right VIP Lounge (mirrors left for balanced flagship symmetry) */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.loungeCouch}
          position={[4.85, 0, -86.6]}
          rotation={[0, -Math.PI / 2, 0]}
          targetSize={2.25}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.coffeeTable}
          position={[3.45, 0, -86.6]}
          targetSize={1.08}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.tableLaptop}
          position={[3.45, 0.544, -86.6]}
          rotation={[0, -Math.PI / 2, 0]}
          targetSize={0.48}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.rugRect}
          position={[4.15, 0.012, -86.6]}
          rotation={[-Math.PI / 2, 0, 0]}
          targetSize={2.95}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantLow}
          position={[5.2, 0, -84.2]}
          targetSize={1.1}
        />

        {/* Symmetrical Brand Wall Flanking Decor */}
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[-4.55, 0, -90.6]}
          targetSize={1.8}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.plantTall}
          position={[4.55, 0, -90.6]}
          targetSize={1.8}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightFloor}
          position={[-5.55, 0, -90.4]}
          targetSize={1.85}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightFloor}
          position={[5.55, 0, -90.4]}
          targetSize={1.85}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightIcosahedron}
          position={[-3.35, 0, -90.5]}
          targetSize={0.62}
        />
        <ShowroomProp
          url={SHOWROOM_PROP_ASSETS.lightIcosahedron}
          position={[3.35, 0, -90.5]}
          targetSize={0.62}
        />

        {/* Actual Wall Art Paintings from Supplied Assets */}
        {GALLERY_PAINTINGS.map((art, i) => (
          <ShowroomProp
            key={`painting-${i}`}
            url={art.url}
            position={art.position}
            rotation={art.rotation}
            targetSize={art.targetSize}
            isWallArt
          />
        ))}
      </Suspense>

      {/* Final monolithic GEARLY wordmark wall */}
      <group position={[0, corridorHeight / 2, wordmarkWallZ]}>
        <mesh>
          <boxGeometry args={[corridorWidth, corridorHeight, 0.4]} />
          <meshStandardMaterial
            color={SHOWROOM_COLORS.charcoal}
            roughness={0.55}
            metalness={0.35}
          />
        </mesh>

        {/* Subtle stepped vertical architectural wings framing the focal plaque */}
        {[-4.55, 4.55].map((x) => (
          <mesh key={`wing-inner-${x}`} position={[x, 0, 0.24]}>
            <boxGeometry args={[0.55, corridorHeight - 0.6, 0.12]} />
            <meshStandardMaterial
              color={SHOWROOM_COLORS.surface}
              roughness={0.42}
              metalness={0.58}
            />
          </mesh>
        ))}
        {[-5.25, 5.25].map((x) => (
          <mesh key={`wing-outer-${x}`} position={[x, 0, 0.21]}>
            <boxGeometry args={[0.35, corridorHeight - 0.9, 0.08]} />
            <meshStandardMaterial
              color={SHOWROOM_COLORS.surface}
              roughness={0.48}
              metalness={0.45}
            />
          </mesh>
        ))}

        {/* Restrained vertical white cove accent strips framing the brand plaque */}
        <mesh position={[-4.02, 0.15, 0.25]}>
          <boxGeometry args={[0.025, 2.7, 0.03]} />
          <meshBasicMaterial
            color={SHOWROOM_COLORS.white}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[4.02, 0.15, 0.25]}>
          <boxGeometry args={[0.025, 2.7, 0.03]} />
          <meshBasicMaterial
            color={SHOWROOM_COLORS.white}
            transparent
            opacity={0.72}
          />
        </mesh>

        {/* Low horizontal dark plinth console grounding the GEARLY brand wall */}
        <mesh position={[0, -corridorHeight / 2 + 0.22, 0.55]}>
          <boxGeometry args={[6.4, 0.44, 0.72]} />
          <meshStandardMaterial
            color={SHOWROOM_COLORS.surface}
            roughness={0.32}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[0, -corridorHeight / 2 + 0.445, 0.9]}>
          <boxGeometry args={[6.1, 0.015, 0.02]} />
          <meshBasicMaterial
            color={SHOWROOM_COLORS.white}
            transparent
            opacity={0.5}
          />
        </mesh>

        <mesh position={[0, 0.15, 0.22]}>
          <boxGeometry args={[7.8, 2.5, 0.04]} />
          <meshStandardMaterial
            color={SHOWROOM_COLORS.obsidian}
            roughness={0.35}
            metalness={0.7}
          />
        </mesh>

        <Text
          position={[0, 0.24, 0.28]}
          fontSize={1.18}
          letterSpacing={0.18}
          anchorX="center"
          anchorY="middle"
        >
          GEARLY
          <meshBasicMaterial map={wordmarkTexture} toneMapped={false} />
        </Text>

        <Text
          position={[0, -0.58, 0.28]}
          fontSize={0.18}
          letterSpacing={0.28}
          color={SHOWROOM_COLORS.white}
          anchorX="center"
          anchorY="middle"
        >
          GEAR UP. GAME ON.
        </Text>
      </group>
    </group>
  );
});

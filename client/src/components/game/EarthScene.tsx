import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import AstronautPlayer from "./AstronautPlayer";
import AstronautVendor from "./AstronautVendor";

export default function EarthScene() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { playerPosition } = useSpaceGame();

  // Pre-calculate tree positions
  const trees = useMemo(() => {
    const treePositions = [];
    for (let i = 0; i < 15; i++) {
      const angle = (i / 15) * Math.PI * 2;
      const radius = 6 + Math.random() * 3;
      treePositions.push({
        id: i,
        x: Math.cos(angle) * radius,
        z: 10 + Math.sin(angle) * radius,
        scale: 0.8 + Math.random() * 0.4
      });
    }
    return treePositions;
  }, []);

  // Update camera to follow player
  useFrame(() => {
    if (cameraRef.current) {
      cameraRef.current.position.set(
        playerPosition.x,
        playerPosition.y + 3,
        playerPosition.z + 8
      );
      cameraRef.current.lookAt(playerPosition.x, playerPosition.y, playerPosition.z);
    }
  });

  return (
    <>
      {/* Camera that follows the astronaut */}
      <PerspectiveCamera
        ref={cameraRef}
        makeDefault
        position={[0, 3, 8]}
        fov={75}
        near={0.1}
        far={1000}
      />

      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1} />

      {/* Green Earth surface/platform */}
      <mesh position={[0, 0, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[12, 64]} />
        <meshStandardMaterial color="#44aa44" />
      </mesh>

      {/* Platform edge - brown dirt */}
      <mesh position={[0, -0.3, 10]}>
        <cylinderGeometry args={[12, 12, 0.6, 64]} />
        <meshStandardMaterial color="#8b5a3c" />
      </mesh>

      {/* Stars in background */}
      <mesh position={[0, 0, -50]}>
        <sphereGeometry args={[80, 32, 32]} />
        <meshBasicMaterial color="#000022" side={THREE.BackSide} />
      </mesh>

      {/* Simple stars */}
      {Array.from({ length: 100 }).map((_, i) => {
        const angle = (i / 100) * Math.PI * 2;
        const radius = 30 + Math.random() * 20;
        const height = (Math.random() - 0.5) * 40;
        return (
          <mesh 
            key={i} 
            position={[
              Math.cos(angle) * radius,
              height,
              10 + Math.sin(angle) * radius - 50
            ]}
          >
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        );
      })}

      {/* Trees */}
      {trees.map((tree) => (
        <group key={tree.id} position={[tree.x, 0, tree.z]} scale={tree.scale}>
          {/* Tree trunk */}
          <mesh position={[0, 1, 0]}>
            <cylinderGeometry args={[0.2, 0.25, 2, 8]} />
            <meshStandardMaterial color="#5c4033" />
          </mesh>
          {/* Tree foliage - bottom layer */}
          <mesh position={[0, 2.5, 0]}>
            <coneGeometry args={[0.8, 1.5, 8]} />
            <meshStandardMaterial color="#228822" />
          </mesh>
          {/* Tree foliage - middle layer */}
          <mesh position={[0, 3.3, 0]}>
            <coneGeometry args={[0.6, 1.2, 8]} />
            <meshStandardMaterial color="#33aa33" />
          </mesh>
          {/* Tree foliage - top layer */}
          <mesh position={[0, 4, 0]}>
            <coneGeometry args={[0.4, 0.8, 8]} />
            <meshStandardMaterial color="#44cc44" />
          </mesh>
        </group>
      ))}

      {/* Landing pad markings */}
      <mesh position={[0, 0.05, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2, 2.5, 32]} />
        <meshBasicMaterial color="#ffff00" />
      </mesh>

      {/* Player astronaut */}
      <AstronautPlayer />

      {/* Vendor astronaut */}
      <AstronautVendor />
    </>
  );
}

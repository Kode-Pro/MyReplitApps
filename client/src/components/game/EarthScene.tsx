import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import AstronautPlayer from "./AstronautPlayer";
import AstronautVendor from "./AstronautVendor";

export default function EarthScene() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { playerPosition } = useSpaceGame();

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
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1} />

      {/* Earth surface/platform */}
      <mesh position={[0, 0, 10]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[10, 64]} />
        <meshStandardMaterial color="#4488ff" />
      </mesh>

      {/* Platform edge */}
      <mesh position={[0, -0.2, 10]}>
        <cylinderGeometry args={[10, 10, 0.5, 64]} />
        <meshStandardMaterial color="#3366dd" />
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

      {/* Building/Structure */}
      <mesh position={[5, 1.5, 5]}>
        <boxGeometry args={[3, 3, 3]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      <mesh position={[5, 3.5, 5]}>
        <coneGeometry args={[2, 1.5, 4]} />
        <meshStandardMaterial color="#666666" />
      </mesh>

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

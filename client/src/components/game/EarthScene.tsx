import { useRef, useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import AstronautPlayer from "./AstronautPlayer";
import AstronautVendor from "./AstronautVendor";
import TouchControls from "./TouchControls";

export default function EarthScene() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { playerPosition, shipColor } = useSpaceGame();
  const [touchMovement, setTouchMovement] = useState({ forward: false, backward: false, left: false, right: false });
  
  const grassTexture = useTexture("/textures/grass.png");
  const woodTexture = useTexture("/textures/wood.jpg");
  const cloudRefs = useRef<THREE.Mesh[]>([]);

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

  // Pre-calculate cloud positions
  const clouds = useMemo(() => {
    const cloudPositions = [];
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const radius = 15 + Math.random() * 10;
      cloudPositions.push({
        id: i,
        x: Math.cos(angle) * radius,
        y: 20 + Math.random() * 10,
        z: 10 + Math.sin(angle) * radius,
        scale: 1 + Math.random() * 2
      });
    }
    return cloudPositions;
  }, []);

  // Handle touch movement
  const handleTouchMove = (direction: { forward: boolean; backward: boolean; left: boolean; right: boolean }) => {
    setTouchMovement(direction);
  };

  // Update camera to follow player and animate clouds
  useFrame((state, delta) => {
    if (cameraRef.current) {
      cameraRef.current.position.set(
        playerPosition.x,
        playerPosition.y + 3,
        playerPosition.z + 8
      );
      cameraRef.current.lookAt(playerPosition.x, playerPosition.y, playerPosition.z);
    }

    // Animate clouds
    cloudRefs.current.forEach(cloud => {
      if (cloud) {
        cloud.position.x += delta * 0.5;
        if (cloud.position.x > 30) {
          cloud.position.x = -30;
        }
      }
    });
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
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 30, 10]} intensity={1.5} castShadow />

      {/* Blue sky background */}
      <mesh position={[0, 0, -50]}>
        <sphereGeometry args={[100, 32, 32]} />
        <meshBasicMaterial color="#87CEEB" side={THREE.BackSide} />
      </mesh>

      {/* Green Earth surface/platform - expanded */}
      <mesh position={[0, 0.05, 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial map={grassTexture} color="#00ff00" />
      </mesh>

      {/* Platform edge - brown dirt */}
      <mesh position={[0, -0.5, 10]}>
        <cylinderGeometry args={[30, 30, 1, 64]} />
        <meshStandardMaterial map={woodTexture} color="#8b5a3c" />
      </mesh>

      {/* Clouds */}
      {clouds.map((cloud, index) => (
        <mesh 
          key={cloud.id} 
          ref={el => cloudRefs.current[index] = el!}
          position={[cloud.x, cloud.y, cloud.z]}
          scale={cloud.scale}
        >
          <sphereGeometry args={[2, 16, 16]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.8} />
        </mesh>
      ))}

      {/* Spaceship behind player */}
      <group position={[0, 1, 15]} rotation={[0, Math.PI, 0]}>
        {/* Main body */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2, 1, 3]} />
          <meshStandardMaterial color={shipColor} metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Cockpit */}
        <mesh position={[0, 0.7, 0.5]}>
          <sphereGeometry args={[0.6, 16, 16]} />
          <meshStandardMaterial color="#00ffff" transparent opacity={0.6} />
        </mesh>
        {/* Wings */}
        <mesh position={[-1.5, 0, 0]}>
          <boxGeometry args={[1, 0.2, 2]} />
          <meshStandardMaterial color={shipColor} metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[1.5, 0, 0]}>
          <boxGeometry args={[1, 0.2, 2]} />
          <meshStandardMaterial color={shipColor} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* Trees */}
      {trees.map((tree) => (
        <group key={tree.id} position={[tree.x, 0, tree.z]} scale={tree.scale}>
          {/* Tree trunk */}
          <mesh position={[0, 1, 0]}>
            <cylinderGeometry args={[0.2, 0.25, 2, 8]} />
            <meshStandardMaterial map={woodTexture} color="#5c4033" />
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
      <AstronautPlayer touchMovement={touchMovement} />

      {/* Vendor astronaut */}
      <AstronautVendor />

      {/* Touch Controls for iPad/Mobile */}
      <TouchControls 
        onMove={handleTouchMove}
        showUpDown={false}
      />
    </>
  );
}

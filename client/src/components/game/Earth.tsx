import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

const EARTH_POSITION = new THREE.Vector3(0, -50, -100);
const LANDING_DISTANCE = 15;

export default function Earth() {
  const earthRef = useRef<THREE.Mesh>(null);
  const { spaceshipPosition, landOnEarth } = useSpaceGame();

  useFrame(() => {
    if (!earthRef.current) return;

    // Rotate Earth
    earthRef.current.rotation.y += 0.001;

    // Check if player is close enough to land
    const distance = spaceshipPosition.distanceTo(EARTH_POSITION);
    if (distance < LANDING_DISTANCE) {
      // Show landing prompt (will implement UI for this)
    }
  });

  const handleClick = () => {
    const distance = spaceshipPosition.distanceTo(EARTH_POSITION);
    if (distance < LANDING_DISTANCE) {
      landOnEarth();
    }
  };

  return (
    <group position={EARTH_POSITION}>
      {/* Earth sphere - ocean blue */}
      <mesh ref={earthRef} onClick={handleClick}>
        <sphereGeometry args={[10, 64, 64]} />
        <meshStandardMaterial 
          color="#1166dd" 
          emissive="#0044aa"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Land masses - green/brown continents */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
        <sphereGeometry args={[10.05, 32, 32]} />
        <meshStandardMaterial 
          color="#228844" 
          transparent
          opacity={0.6}
          roughness={0.8}
        />
      </mesh>

      {/* North America-like landmass */}
      <mesh position={[-3, 5, 8]} rotation={[0.5, -0.3, 0]}>
        <sphereGeometry args={[2.5, 16, 16]} />
        <meshStandardMaterial color="#33aa55" />
      </mesh>

      {/* South America-like landmass */}
      <mesh position={[-2, 2, 9]} rotation={[0.3, -0.5, 0]}>
        <sphereGeometry args={[1.8, 16, 16]} />
        <meshStandardMaterial color="#44bb66" />
      </mesh>

      {/* Africa-like landmass */}
      <mesh position={[1, 3, 9.5]} rotation={[0.4, 0.2, 0]}>
        <sphereGeometry args={[2, 16, 16]} />
        <meshStandardMaterial color="#aa8844" />
      </mesh>

      {/* Europe-like landmass */}
      <mesh position={[2, 6, 8]} rotation={[0.6, 0.3, 0]}>
        <sphereGeometry args={[1.5, 16, 16]} />
        <meshStandardMaterial color="#44aa66" />
      </mesh>

      {/* Asia-like landmass */}
      <mesh position={[5, 5, 7]} rotation={[0.5, 0.8, 0]}>
        <sphereGeometry args={[3, 16, 16]} />
        <meshStandardMaterial color="#558833" />
      </mesh>

      {/* Atmosphere glow */}
      <mesh scale={1.1}>
        <sphereGeometry args={[10, 32, 32]} />
        <meshBasicMaterial 
          color="#88ccff" 
          transparent 
          opacity={0.3}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Landing zone indicator */}
      <mesh position={[0, 10.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3, 4, 32]} />
        <meshBasicMaterial 
          color="#00ff00" 
          transparent 
          opacity={0.5}
        />
      </mesh>

      {/* Landing platform */}
      <mesh position={[0, 10.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[3, 3, 0.5, 32]} />
        <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Ambient light for Earth */}
      <pointLight position={[0, 0, 0]} intensity={0.5} distance={30} color="#ffffff" />
    </group>
  );
}

export { EARTH_POSITION };

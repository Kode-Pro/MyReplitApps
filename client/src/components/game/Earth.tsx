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
      {/* Earth sphere */}
      <mesh ref={earthRef} onClick={handleClick}>
        <sphereGeometry args={[10, 64, 64]} />
        <meshStandardMaterial 
          color="#2255ff" 
          emissive="#1133aa"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Atmosphere glow */}
      <mesh scale={1.1}>
        <sphereGeometry args={[10, 32, 32]} />
        <meshBasicMaterial 
          color="#88ccff" 
          transparent 
          opacity={0.2}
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

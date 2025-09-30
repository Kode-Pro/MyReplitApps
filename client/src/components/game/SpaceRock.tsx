import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SpaceRockProps {
  id: string;
  position: THREE.Vector3;
  rotation: THREE.Euler;
}

export default function SpaceRock({ id, position, rotation }: SpaceRockProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Animate rotation
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.y += delta * 0.3;
      meshRef.current.rotation.z += delta * 0.2;
    }
  });

  return (
    <mesh 
      ref={meshRef}
      position={[position.x, position.y, position.z]}
    >
      <dodecahedronGeometry args={[1.5]} />
      <meshStandardMaterial 
        color="#888888" 
        roughness={0.8}
        metalness={0.2}
      />
    </mesh>
  );
}

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
}

export default function AstronautPlayer() {
  const meshRef = useRef<THREE.Group>(null);
  const [, getKeys] = useKeyboardControls<Controls>();
  const { updatePlayerPosition } = useSpaceGame();
  
  const velocity = useRef(new THREE.Vector3());
  const position = useRef(new THREE.Vector3(0, 1, 10));

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const controls = getKeys();
    const speed = 8;

    // Handle movement (ground-based, only X and Z)
    if (controls.forward) {
      velocity.current.z -= speed * delta;
    }
    if (controls.backward) {
      velocity.current.z += speed * delta;
    }
    if (controls.left) {
      velocity.current.x -= speed * delta;
    }
    if (controls.right) {
      velocity.current.x += speed * delta;
    }

    // Apply friction
    velocity.current.multiplyScalar(0.9);

    // Update position
    position.current.add(velocity.current);

    // Keep on ground
    position.current.y = 1;

    // Boundaries (keep on platform)
    const boundary = 8;
    if (position.current.x > boundary) {
      position.current.x = boundary;
      velocity.current.x = 0;
    }
    if (position.current.x < -boundary) {
      position.current.x = -boundary;
      velocity.current.x = 0;
    }
    if (position.current.z > boundary + 10) {
      position.current.z = boundary + 10;
      velocity.current.z = 0;
    }
    if (position.current.z < -boundary + 10) {
      position.current.z = -boundary + 10;
      velocity.current.z = 0;
    }

    // Apply transforms
    meshRef.current.position.copy(position.current);

    // Update store
    updatePlayerPosition(position.current);
  });

  return (
    <group ref={meshRef}>
      {/* Astronaut body */}
      <mesh position={[0, 0.5, 0]}>
        <capsuleGeometry args={[0.3, 0.8, 8, 16]} />
        <meshStandardMaterial color="#eeeeee" />
      </mesh>

      {/* Helmet */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Visor */}
      <mesh position={[0, 1.2, 0.3]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial 
          color="#333388" 
          transparent 
          opacity={0.8}
          metalness={0.9}
        />
      </mesh>

      {/* Backpack */}
      <mesh position={[0, 0.7, -0.4]}>
        <boxGeometry args={[0.5, 0.6, 0.3]} />
        <meshStandardMaterial color="#888888" />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.4, 0.5, 0]} rotation={[0, 0, 0.3]}>
        <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
        <meshStandardMaterial color="#eeeeee" />
      </mesh>
      <mesh position={[0.4, 0.5, 0]} rotation={[0, 0, -0.3]}>
        <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
        <meshStandardMaterial color="#eeeeee" />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.2, -0.3, 0]}>
        <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
      <mesh position={[0.2, -0.3, 0]}>
        <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
        <meshStandardMaterial color="#dddddd" />
      </mesh>
    </group>
  );
}

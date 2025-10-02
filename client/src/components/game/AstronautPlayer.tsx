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

interface AstronautPlayerProps {
  touchMovement?: { forward: boolean; backward: boolean; left: boolean; right: boolean };
}

export default function AstronautPlayer({ touchMovement }: AstronautPlayerProps = {}) {
  const meshRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const [, getKeys] = useKeyboardControls<Controls>();
  const { updatePlayerPosition, astronautColor } = useSpaceGame();
  
  const velocity = useRef(new THREE.Vector3());
  const position = useRef(new THREE.Vector3(0, 1, 10));
  const walkTime = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const controls = getKeys();
    const speed = 5;

    // Merge keyboard and touch controls
    const forward = controls.forward || touchMovement?.forward || false;
    const backward = controls.backward || touchMovement?.backward || false;
    const left = controls.left || touchMovement?.left || false;
    const right = controls.right || touchMovement?.right || false;

    // Check if moving
    const isMoving = forward || backward || left || right;

    // Handle movement (ground-based, only X and Z)
    if (forward) {
      velocity.current.z -= speed * delta;
    }
    if (backward) {
      velocity.current.z += speed * delta;
    }
    if (left) {
      velocity.current.x -= speed * delta;
    }
    if (right) {
      velocity.current.x += speed * delta;
    }

    // Walking animation
    if (isMoving) {
      walkTime.current += delta * 8;
      
      const legSwing = Math.sin(walkTime.current) * 0.8;
      const armSwing = Math.sin(walkTime.current) * 0.6;
      
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = legSwing;
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = -legSwing;
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -armSwing * 0.5;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = armSwing * 0.5;
      }
    } else {
      // Reset to idle position
      if (leftLegRef.current) leftLegRef.current.rotation.x *= 0.9;
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.9;
      if (leftArmRef.current) leftArmRef.current.rotation.x = 0.3;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.3;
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
        <meshStandardMaterial color={astronautColor} />
      </mesh>

      {/* Helmet */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color={astronautColor} />
      </mesh>

      {/* Visor */}
      <mesh position={[0, 1.2, 0.3]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial 
          color="#00ffff" 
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
      <mesh ref={leftArmRef} position={[-0.4, 0.5, 0]} rotation={[0, 0, 0.3]}>
        <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
        <meshStandardMaterial color={astronautColor} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.4, 0.5, 0]} rotation={[0, 0, -0.3]}>
        <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
        <meshStandardMaterial color={astronautColor} />
      </mesh>

      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.2, -0.3, 0]}>
        <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
        <meshStandardMaterial color={astronautColor} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.2, -0.3, 0]}>
        <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
        <meshStandardMaterial color={astronautColor} />
      </mesh>
    </group>
  );
}

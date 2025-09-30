import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  up = 'up',
  down = 'down',
}

export default function Spaceship() {
  const meshRef = useRef<THREE.Group>(null);
  const [subscribe, getKeys] = useKeyboardControls<Controls>();
  const { updateSpaceshipPosition, updateSpaceshipRotation, rocks, collectRock } = useSpaceGame();
  const { playSuccess } = useAudio();
  
  const velocity = useRef(new THREE.Vector3());
  const position = useRef(new THREE.Vector3(0, 0, 0));
  const rotation = useRef(new THREE.Euler(0, 0, 0));

  // Log control changes for debugging
  useEffect(() => {
    const unsubscribeForward = subscribe(
      (state) => state.forward,
      (pressed) => console.log("Forward:", pressed)
    );
    const unsubscribeLeft = subscribe(
      (state) => state.left,
      (pressed) => console.log("Left:", pressed)
    );
    const unsubscribeRight = subscribe(
      (state) => state.right,
      (pressed) => console.log("Right:", pressed)
    );
    
    return () => {
      unsubscribeForward();
      unsubscribeLeft();
      unsubscribeRight();
    };
  }, [subscribe]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const controls = getKeys();
    const speed = 20;
    const rotationSpeed = 2;

    // Handle movement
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
    if (controls.up) {
      velocity.current.y += speed * delta;
    }
    if (controls.down) {
      velocity.current.y -= speed * delta;
    }

    // Apply friction
    velocity.current.multiplyScalar(0.95);

    // Update position
    position.current.add(velocity.current);

    // Update rotation based on movement for visual feedback
    if (controls.left) {
      rotation.current.z = Math.min(rotation.current.z + rotationSpeed * delta, 0.3);
    } else if (controls.right) {
      rotation.current.z = Math.max(rotation.current.z - rotationSpeed * delta, -0.3);
    } else {
      rotation.current.z *= 0.95; // Return to center
    }

    if (controls.up) {
      rotation.current.x = Math.max(rotation.current.x - rotationSpeed * delta, -0.3);
    } else if (controls.down) {
      rotation.current.x = Math.min(rotation.current.x + rotationSpeed * delta, 0.3);
    } else {
      rotation.current.x *= 0.95; // Return to center
    }

    // Apply transforms
    meshRef.current.position.copy(position.current);
    meshRef.current.rotation.copy(rotation.current);

    // Update store
    updateSpaceshipPosition(position.current);
    updateSpaceshipRotation(rotation.current);

    // Check for rock collisions
    const spaceshipBox = new THREE.Box3().setFromObject(meshRef.current);
    
    rocks.forEach((rock) => {
      if (!rock.collected) {
        const rockPosition = rock.position;
        const distance = position.current.distanceTo(rockPosition);
        
        // Simple sphere collision (radius = 2)
        if (distance < 3) {
          collectRock(rock.id);
          playSuccess();
        }
      }
    });
  });

  return (
    <group ref={meshRef}>
      {/* Main body */}
      <mesh>
        <cylinderGeometry args={[0.3, 0.8, 3, 8]} />
        <meshStandardMaterial color="#4444ff" />
      </mesh>
      
      {/* Wings */}
      <mesh position={[-1, 0, 0.5]}>
        <boxGeometry args={[1, 0.1, 0.5]} />
        <meshStandardMaterial color="#3333cc" />
      </mesh>
      <mesh position={[1, 0, 0.5]}>
        <boxGeometry args={[1, 0.1, 0.5]} />
        <meshStandardMaterial color="#3333cc" />
      </mesh>
      
      {/* Engine glow */}
      <mesh position={[0, 0, 1.8]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial color="#ff4444" />
      </mesh>
    </group>
  );
}

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls, useTexture } from "@react-three/drei";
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

interface SpaceshipProps {
  touchMovement?: { forward: boolean; backward: boolean; left: boolean; right: boolean; up?: boolean; down?: boolean };
}

export default function Spaceship({ touchMovement }: SpaceshipProps = {}) {
  const meshRef = useRef<THREE.Group>(null);
  const [subscribe, getKeys] = useKeyboardControls<Controls>();
  const { updateSpaceshipPosition, updateSpaceshipRotation, cameraRotation, shipColor } = useSpaceGame();
  
  const metalTexture = useTexture("/textures/asphalt.png");
  
  const position = useRef(new THREE.Vector3(0, 0, -50));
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
    const speed = 30; // Direct movement speed (units per second)
    const rotationSpeed = 1;

    // Merge keyboard and touch controls
    const forward = controls.forward || touchMovement?.forward || false;
    const backward = controls.backward || touchMovement?.backward || false;
    const left = controls.left || touchMovement?.left || false;
    const right = controls.right || touchMovement?.right || false;
    const up = controls.up || touchMovement?.up || false;
    const down = controls.down || touchMovement?.down || false;

    // Calculate movement direction based on camera rotation
    const forwardX = -Math.sin(cameraRotation);
    const forwardZ = -Math.cos(cameraRotation);
    const rightX = Math.cos(cameraRotation);
    const rightZ = -Math.sin(cameraRotation);

    // Handle camera-relative movement
    if (forward) {
      position.current.x += forwardX * speed * delta;
      position.current.z += forwardZ * speed * delta;
    }
    if (backward) {
      position.current.x -= forwardX * speed * delta;
      position.current.z -= forwardZ * speed * delta;
    }
    if (left) {
      position.current.x -= rightX * speed * delta;
      position.current.z -= rightZ * speed * delta;
    }
    if (right) {
      position.current.x += rightX * speed * delta;
      position.current.z += rightZ * speed * delta;
    }
    if (up) {
      position.current.y += speed * delta;
    }
    if (down) {
      position.current.y -= speed * delta;
    }

    // Apply boundaries to keep player in play area
    const boundary = 700;
    const boundaryY = 200;
    
    position.current.x = Math.max(-boundary, Math.min(boundary, position.current.x));
    position.current.y = Math.max(-boundaryY, Math.min(boundaryY, position.current.y));
    position.current.z = Math.max(-boundary, Math.min(boundary, position.current.z));

    // Point ship in camera direction
    rotation.current.y = cameraRotation;

    // Update rotation based on movement for visual feedback
    if (left) {
      rotation.current.z = Math.min(rotation.current.z + rotationSpeed * delta, 0.3);
    } else if (right) {
      rotation.current.z = Math.max(rotation.current.z - rotationSpeed * delta, -0.3);
    } else {
      rotation.current.z *= 0.95; // Return to center
    }

    if (up) {
      rotation.current.x = Math.max(rotation.current.x - rotationSpeed * delta, -0.3);
    } else if (down) {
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
  });

  return (
    <group ref={meshRef}>
      {/* Main fuselage - shuttle body */}
      <mesh position={[0, 0, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.5, 4, 8]} />
        <meshStandardMaterial map={metalTexture} color={shipColor} metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Nose cone */}
      <mesh position={[0, 0, -2.7]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.4, 0.8, 8]} />
        <meshStandardMaterial map={metalTexture} color={shipColor} metalness={0.5} roughness={0.5} />
      </mesh>
      
      {/* Cockpit window */}
      <mesh position={[0, 0.3, -2.2]}>
        <boxGeometry args={[0.4, 0.2, 0.5]} />
        <meshStandardMaterial color="#00ffff" metalness={0.9} roughness={0.1} transparent opacity={0.6} />
      </mesh>
      
      {/* Delta wings */}
      <mesh position={[-1.2, 0, 0.5]}>
        <boxGeometry args={[1.6, 0.1, 2]} />
        <meshStandardMaterial map={metalTexture} color={shipColor} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[1.2, 0, 0.5]}>
        <boxGeometry args={[1.6, 0.1, 2]} />
        <meshStandardMaterial map={metalTexture} color={shipColor} metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Vertical tail */}
      <mesh position={[0, 0.6, 1.5]}>
        <boxGeometry args={[0.1, 1, 0.8]} />
        <meshStandardMaterial map={metalTexture} color={shipColor} metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Engine thrusters */}
      <mesh position={[-0.3, -0.2, 1.5]}>
        <cylinderGeometry args={[0.15, 0.15, 0.6]} />
        <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0.3, -0.2, 1.5]}>
        <cylinderGeometry args={[0.15, 0.15, 0.6]} />
        <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.3} />
      </mesh>
      
      {/* Engine glow */}
      <mesh position={[-0.3, -0.2, 1.8]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial color="#4488ff" />
      </mesh>
      <mesh position={[0.3, -0.2, 1.8]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshBasicMaterial color="#4488ff" />
      </mesh>
    </group>
  );
}

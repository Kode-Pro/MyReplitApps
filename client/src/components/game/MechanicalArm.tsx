import { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";

interface MechanicalArmProps {
  spaceshipPosition: THREE.Vector3;
}

export default function MechanicalArm({ spaceshipPosition }: MechanicalArmProps) {
  const armGroupRef = useRef<THREE.Group>(null);
  const grabberRef = useRef<THREE.Group>(null);
  
  const { camera } = useThree();
  const { rocks, collectRock } = useSpaceGame();
  const { playSuccess } = useAudio();
  
  const [targetPoint] = useState(new THREE.Vector3());
  const [raycaster] = useState(new THREE.Raycaster());
  const [grabberWorldPos] = useState(new THREE.Vector3());

  useFrame((state) => {
    if (!armGroupRef.current || !grabberRef.current) return;

    // Get mouse position
    const mousePos = new THREE.Vector2(state.pointer.x, state.pointer.y);

    // Cast ray from camera through mouse position
    raycaster.setFromCamera(mousePos, camera);
    
    // Project ray to a point in front of ship (10-15 units)
    const rayDirection = raycaster.ray.direction.clone();
    targetPoint.copy(raycaster.ray.origin).add(rayDirection.multiplyScalar(15));

    // Make arm point towards target (in local space of ship)
    const localTarget = targetPoint.clone().sub(spaceshipPosition);
    armGroupRef.current.lookAt(armGroupRef.current.position.clone().add(localTarget));

    // Get grabber world position
    grabberRef.current.getWorldPosition(grabberWorldPos);

    // Check for rock collision with grabber
    const grabRadius = 2.5;
    rocks.forEach((rock) => {
      if (rock.collected) return;
      
      const distanceToRock = grabberWorldPos.distanceTo(rock.position);
      if (distanceToRock < grabRadius) {
        collectRock(rock.id);
        playSuccess();
      }
    });
  });

  return (
    <group ref={armGroupRef} position={[0, 0, -2]}>
      {/* Base Joint */}
      <mesh>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Arm Segment 1 */}
      <mesh position={[0, 0, -2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.15, 4, 8]} />
        <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Middle Joint */}
      <mesh position={[0, 0, -4]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Arm Segment 2 */}
      <mesh position={[0, 0, -6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.12, 4, 8]} />
        <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Grabber/Claw */}
      <group ref={grabberRef} position={[0, 0, -8]}>
        {/* Grabber base */}
        <mesh>
          <cylinderGeometry args={[0.3, 0.2, 0.6, 8]} />
          <meshStandardMaterial color="#ffaa00" metalness={0.7} roughness={0.3} />
        </mesh>
        
        {/* Left claw */}
        <mesh position={[-0.3, -0.4, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.15, 1, 0.15]} />
          <meshStandardMaterial color="#ffaa00" metalness={0.7} roughness={0.3} />
        </mesh>
        
        {/* Right claw */}
        <mesh position={[0.3, -0.4, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.15, 1, 0.15]} />
          <meshStandardMaterial color="#ffaa00" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Glow effect at grabber */}
        <pointLight position={[0, -0.8, 0]} intensity={1} distance={8} color="#ffaa00" />
        <mesh position={[0, -0.8, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshBasicMaterial color="#ffaa00" transparent opacity={0.5} />
        </mesh>
      </group>
    </group>
  );
}

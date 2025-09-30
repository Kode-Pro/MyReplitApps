import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";

export default function EnemyShip() {
  const meshRef = useRef<THREE.Group>(null);
  const { spaceshipPosition, updateEnemyPosition, addBullet, takeDamage, bullets, updateBullets } = useSpaceGame();
  const { playHit } = useAudio();
  
  const position = useRef(new THREE.Vector3(30, 10, -30));
  const shootTimer = useRef(0);
  const moveTimer = useRef(0);
  const moveDirection = useRef(new THREE.Vector3(1, 0, 0));

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Move enemy in a pattern (circular motion around the play area)
    moveTimer.current += delta;
    const radius = 40;
    position.current.x = Math.cos(moveTimer.current * 0.3) * radius;
    position.current.z = Math.sin(moveTimer.current * 0.3) * radius;
    position.current.y = 10 + Math.sin(moveTimer.current * 0.5) * 5;

    meshRef.current.position.copy(position.current);
    
    // Look at player
    meshRef.current.lookAt(spaceshipPosition);

    updateEnemyPosition(position.current);

    // Shoot at player every 2 seconds
    shootTimer.current += delta;
    if (shootTimer.current > 2) {
      shootTimer.current = 0;
      
      // Calculate direction to player
      const direction = new THREE.Vector3()
        .subVectors(spaceshipPosition, position.current)
        .normalize();
      
      addBullet(position.current, direction);
      console.log("Enemy fired bullet!");
    }

    // Update bullets
    const activeBullets = bullets.filter(bullet => {
      if (!bullet.active) return false;

      // Move bullet (slower so it's more visible)
      bullet.position.add(bullet.direction.clone().multiplyScalar(delta * 30));

      // Check collision with player (simple distance check)
      const distanceToPlayer = bullet.position.distanceTo(spaceshipPosition);
      if (distanceToPlayer < 2) {
        takeDamage(10);
        playHit();
        console.log("Player hit by bullet!");
        return false; // Remove bullet
      }

      // Remove bullet if too far from origin
      if (bullet.position.length() > 200) {
        return false;
      }

      return true;
    });

    updateBullets(activeBullets);
  });

  return (
    <>
      {/* Enemy ship - red shuttle */}
      <group ref={meshRef}>
        {/* Main fuselage - shuttle body */}
        <mesh position={[0, 0, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.4, 0.5, 4, 8]} />
          <meshStandardMaterial color="#ff0000" />
        </mesh>
        
        {/* Nose cone */}
        <mesh position={[0, 0, -2.7]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.4, 0.8, 8]} />
          <meshStandardMaterial color="#cc0000" />
        </mesh>
        
        {/* Cockpit window */}
        <mesh position={[0, 0.3, -2.2]}>
          <boxGeometry args={[0.4, 0.2, 0.5]} />
          <meshStandardMaterial color="#330000" />
        </mesh>
        
        {/* Delta wings */}
        <mesh position={[-1.2, 0, 0.5]}>
          <boxGeometry args={[1.6, 0.1, 2]} />
          <meshStandardMaterial color="#ff0000" />
        </mesh>
        <mesh position={[1.2, 0, 0.5]}>
          <boxGeometry args={[1.6, 0.1, 2]} />
          <meshStandardMaterial color="#ff0000" />
        </mesh>
        
        {/* Vertical tail */}
        <mesh position={[0, 0.6, 1.5]}>
          <boxGeometry args={[0.1, 1, 0.8]} />
          <meshStandardMaterial color="#ff0000" />
        </mesh>
        
        {/* Engine thrusters */}
        <mesh position={[-0.3, -0.2, 1.5]}>
          <cylinderGeometry args={[0.15, 0.15, 0.6]} />
          <meshStandardMaterial color="#660000" />
        </mesh>
        <mesh position={[0.3, -0.2, 1.5]}>
          <cylinderGeometry args={[0.15, 0.15, 0.6]} />
          <meshStandardMaterial color="#660000" />
        </mesh>
        
        {/* Engine glow */}
        <mesh position={[-0.3, -0.2, 1.8]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial color="#ffaa00" />
        </mesh>
        <mesh position={[0.3, -0.2, 1.8]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial color="#ffaa00" />
        </mesh>
      </group>

      {/* Render bullets */}
      {bullets.map((bullet) => (
        <group key={bullet.id} position={[bullet.position.x, bullet.position.y, bullet.position.z]}>
          {/* Bright glowing core */}
          <mesh>
            <sphereGeometry args={[0.5]} />
            <meshBasicMaterial color="#ff0000" />
          </mesh>
          {/* Outer glow */}
          <mesh>
            <sphereGeometry args={[0.8]} />
            <meshBasicMaterial color="#ff4444" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </>
  );
}

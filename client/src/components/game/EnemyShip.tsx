import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";

export default function EnemyShip() {
  const meshRef = useRef<THREE.Group>(null);
  const { spaceshipPosition, updateEnemyPosition, addBullet, takeDamage, bullets, updateBullets } = useSpaceGame();
  const { playHit } = useAudio();
  
  const position = useRef(new THREE.Vector3(300, 50, -300));
  const shootTimer = useRef(-5); // Start with -5 so enemy doesn't shoot for first 5 seconds
  const moveTimer = useRef(0);
  const moveDirection = useRef(new THREE.Vector3(1, 0, 0));
  const justShot = useRef(false);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Move enemy in a pattern (circular motion around the play area)
    moveTimer.current += delta;
    const radius = 350; // Even larger radius for solar system scale
    position.current.x = Math.cos(moveTimer.current * 0.2) * radius;
    position.current.z = Math.sin(moveTimer.current * 0.2) * radius;
    position.current.y = 50 + Math.sin(moveTimer.current * 0.5) * 30;

    meshRef.current.position.copy(position.current);
    
    // Look at player
    meshRef.current.lookAt(spaceshipPosition);

    updateEnemyPosition(position.current);

    // Shoot at player every 3 seconds (slower rate), with 5 second delay at start
    shootTimer.current += delta;
    if (shootTimer.current > 3) {
      shootTimer.current = 0;
      
      // Calculate direction to player
      const direction = new THREE.Vector3()
        .subVectors(spaceshipPosition, position.current)
        .normalize();
      
      // IMPORTANT: Clone position so bullets don't share the same reference!
      addBullet(position.current.clone(), direction);
      justShot.current = true; // Mark that we just shot
      return; // Skip bullet update this frame to let the new bullet be added to store
    }

    // Skip bullet update if we just shot last frame
    if (justShot.current) {
      justShot.current = false;
      return;
    }

    // Update bullets - create new objects instead of mutating
    const activeBullets = bullets.map(bullet => {
      if (!bullet.active) return bullet;

      // Calculate new position (don't mutate!)
      const newPosition = bullet.position.clone().add(
        bullet.direction.clone().multiplyScalar(delta * 30)
      );

      // Check collision with player
      const distanceToPlayer = newPosition.distanceTo(spaceshipPosition);
      if (distanceToPlayer < 2) {
        takeDamage(10);
        playHit();
        return { ...bullet, active: false };
      }

      // Remove bullet if too far from origin (increased range)
      if (newPosition.length() > 500) {
        return { ...bullet, active: false };
      }

      return { ...bullet, position: newPosition };
    }).filter(bullet => bullet.active);
    
    updateBullets(activeBullets);
  });

  return (
    <>
      {/* Enemy ship - red shuttle */}
      <group ref={meshRef} rotation={[0, Math.PI, 0]}>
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

      {/* Render bullets - larger and brighter */}
      {bullets.map((bullet) => (
        <group key={bullet.id} position={[bullet.position.x, bullet.position.y, bullet.position.z]}>
          {/* Bright glowing core */}
          <mesh>
            <sphereGeometry args={[1.2]} />
            <meshBasicMaterial color="#ffff00" />
          </mesh>
          {/* Outer glow */}
          <mesh>
            <sphereGeometry args={[1.8]} />
            <meshBasicMaterial color="#ff8800" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}
    </>
  );
}

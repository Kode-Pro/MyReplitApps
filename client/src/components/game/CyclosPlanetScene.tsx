import { useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, KeyboardControls, useKeyboardControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import TouchControls from "./TouchControls";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  attack = 'attack',
}

interface CyclosPlayerProps {
  touchMovement?: { forward: boolean; backward: boolean; left: boolean; right: boolean };
  touchAttack?: boolean;
}

function CyclosPlayer({ touchMovement, touchAttack }: CyclosPlayerProps = {}) {
  const meshRef = useRef<THREE.Group>(null);
  const [subscribe, getKeys] = useKeyboardControls<Controls>();
  const { 
    updatePlayerPosition, 
    playerPosition, 
    cyclosEnemies, 
    attackCyclosEnemy, 
    removeDeadEnemies,
    swordLevel,
    astronautColor 
  } = useSpaceGame();
  
  const position = useRef(playerPosition.clone());
  const attackCooldown = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const controls = getKeys();
    const speed = 5;

    // Merge keyboard and touch controls
    const forward = controls.forward || touchMovement?.forward || false;
    const backward = controls.backward || touchMovement?.backward || false;
    const left = controls.left || touchMovement?.left || false;
    const right = controls.right || touchMovement?.right || false;
    const attack = controls.attack || touchAttack || false;

    if (forward) position.current.z -= speed * delta;
    if (backward) position.current.z += speed * delta;
    if (left) position.current.x -= speed * delta;
    if (right) position.current.x += speed * delta;

    position.current.y = 1;

    position.current.x = Math.max(-20, Math.min(20, position.current.x));
    position.current.z = Math.max(-20, Math.min(20, position.current.z));

    meshRef.current.position.copy(position.current);
    updatePlayerPosition(position.current);

    attackCooldown.current = Math.max(0, attackCooldown.current - delta);

    if (attack && attackCooldown.current === 0) {
      const damage = 5 * swordLevel;
      
      for (const enemy of cyclosEnemies) {
        if (enemy.health > 0) {
          const distance = position.current.distanceTo(enemy.position);
          if (distance < 3) {
            attackCyclosEnemy(enemy.id, damage);
            attackCooldown.current = 0.5;
            console.log(`Attacked ${enemy.isBoss ? 'boss' : 'enemy'} for ${damage} damage!`);
            break;
          }
        }
      }
    }

    removeDeadEnemies();
  });

  return (
    <>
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
        <mesh position={[-0.4, 0.5, 0]} rotation={[0, 0, 0.3]}>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color={astronautColor} />
        </mesh>
        <mesh position={[0.4, 0.5, 0]} rotation={[0, 0, -0.3]}>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color={astronautColor} />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.2, -0.3, 0]}>
          <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
          <meshStandardMaterial color={astronautColor} />
        </mesh>
        <mesh position={[0.2, -0.3, 0]}>
          <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
          <meshStandardMaterial color={astronautColor} />
        </mesh>
      </group>
    </>
  );
}

function CyclosEnemy({ enemy }: { enemy: { id: string; position: THREE.Vector3; health: number; isBoss: boolean; bossLevel?: number; maxHealth?: number } }) {
  const meshRef = useRef<THREE.Group>(null);
  const { playerPosition, takeDamage } = useSpaceGame();
  const attackCooldown = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current || enemy.health <= 0) return;

    const direction = new THREE.Vector3().subVectors(playerPosition, enemy.position).normalize();
    enemy.position.add(direction.multiplyScalar(delta * (enemy.isBoss ? 1.5 : 2)));

    meshRef.current.position.copy(enemy.position);

    const distance = enemy.position.distanceTo(playerPosition);
    attackCooldown.current = Math.max(0, attackCooldown.current - delta);
    
    if (distance < 2 && attackCooldown.current === 0) {
      const damage = enemy.isBoss ? 15 : 5;
      takeDamage(damage);
      attackCooldown.current = 1;
    }
  });

  const scale = enemy.isBoss ? 2 : 1;
  const healthPercent = enemy.maxHealth ? (enemy.health / enemy.maxHealth) * 100 : 100;

  return (
    <group ref={meshRef}>
      <mesh position={[0, 0, 0]} scale={scale}>
        <capsuleGeometry args={[0.3, 1, 8, 16]} />
        <meshStandardMaterial color="#ff0000" />
      </mesh>
      <mesh position={[0, 0.3 * scale, 0]} scale={scale}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#ff0000" />
      </mesh>
      
      {enemy.isBoss && (
        <Html position={[0, 3, 0]} center>
          <div style={{ 
            background: 'rgba(0,0,0,0.8)', 
            padding: '4px 8px', 
            borderRadius: '4px',
            color: 'white',
            fontSize: '14px',
            whiteSpace: 'nowrap'
          }}>
            <div>Boss Level {enemy.bossLevel}</div>
            <div style={{ 
              width: '100px', 
              height: '8px', 
              background: '#333', 
              borderRadius: '4px',
              marginTop: '4px'
            }}>
              <div style={{ 
                width: `${healthPercent}%`, 
                height: '100%', 
                background: '#ff0000', 
                borderRadius: '4px',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function CyclosPlanetScene() {
  const { leaveCyclos, cyclosWave, cyclosEnemies } = useSpaceGame();
  const [touchMovement, setTouchMovement] = useState({ forward: false, backward: false, left: false, right: false });
  const [touchAttack, setTouchAttack] = useState(false);

  // Handle touch movement
  const handleTouchMove = (direction: { forward: boolean; backward: boolean; left: boolean; right: boolean }) => {
    setTouchMovement(direction);
  };

  // Handle touch attack
  const handleTouchAttack = () => {
    setTouchAttack(true);
    setTimeout(() => setTouchAttack(false), 100);
  };

  const keyMap = [
    { name: Controls.forward, keys: ['KeyW', 'ArrowUp'] },
    { name: Controls.backward, keys: ['KeyS', 'ArrowDown'] },
    { name: Controls.left, keys: ['KeyA', 'ArrowLeft'] },
    { name: Controls.right, keys: ['KeyD', 'ArrowRight'] },
    { name: Controls.attack, keys: ['Space'] },
  ];

  return (
    <KeyboardControls map={keyMap}>
      <PerspectiveCamera makeDefault position={[0, 8, 20]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[0, 5, 0]} intensity={2} color="#ff0000" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#330000" />
      </mesh>

      <CyclosPlayer touchMovement={touchMovement} touchAttack={touchAttack} />

      {cyclosEnemies.map(enemy => (
        <CyclosEnemy key={enemy.id} enemy={enemy} />
      ))}

      {/* Touch Controls for iPad/Mobile */}
      <TouchControls 
        onMove={handleTouchMove}
        showUpDown={false}
        showAttack={true}
        onAttack={handleTouchAttack}
      />

      <Html fullscreen>
        <div style={{ 
          position: 'absolute', 
          top: '20px', 
          left: '50%', 
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '8px',
          fontSize: '20px',
          fontWeight: 'bold'
        }}>
          Wave {cyclosWave} - {cyclosEnemies.filter(e => e.health > 0).length} Enemies
        </div>
        
        <div style={{ 
          position: 'absolute', 
          bottom: '100px', 
          left: '50%', 
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '8px',
          fontSize: '16px',
          textAlign: 'center'
        }}>
          WASD to move - SPACE to attack
        </div>

        <button
          onClick={leaveCyclos}
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            padding: '12px 24px',
            fontSize: '18px',
            background: '#ff0000',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Leave Cyclos
        </button>
      </Html>
    </KeyboardControls>
  );
}

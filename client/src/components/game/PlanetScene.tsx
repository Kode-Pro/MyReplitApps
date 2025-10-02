import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Html, KeyboardControls } from "@react-three/drei";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { PLANET_CONFIGS, generatePlanetRocks } from "../../lib/planetConfig";
import MiningModal from "./MiningModal.tsx";
import TouchControls from "./TouchControls";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
}

interface PlanetPlayerProps {
  touchMovement?: { forward: boolean; backward: boolean; left: boolean; right: boolean };
}

function PlanetPlayer({ touchMovement }: PlanetPlayerProps = {}) {
  const meshRef = useRef<THREE.Group>(null);
  const [subscribe, getKeys] = useKeyboardControls<Controls>();
  const { updatePlayerPosition, playerPosition, currentPlanet, startMining, getPlanetRocks, astronautColor } = useSpaceGame();
  
  const position = useRef(playerPosition.clone());
  const [nearRock, setNearRock] = useState<{id: string, gemValue: number} | null>(null);

  // Get rocks for the current planet from store
  const planetRocks = currentPlanet ? getPlanetRocks(currentPlanet) : [];

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const controls = getKeys();
    const speed = 3;

    // Merge keyboard and touch controls
    const forward = controls.forward || touchMovement?.forward || false;
    const backward = controls.backward || touchMovement?.backward || false;
    const left = controls.left || touchMovement?.left || false;
    const right = controls.right || touchMovement?.right || false;

    // WASD movement
    if (forward) position.current.z -= speed * delta;
    if (backward) position.current.z += speed * delta;
    if (left) position.current.x -= speed * delta;
    if (right) position.current.x += speed * delta;

    // Keep player on ground
    position.current.y = 1;

    // Boundary limits
    position.current.x = Math.max(-15, Math.min(15, position.current.x));
    position.current.z = Math.max(-15, Math.min(15, position.current.z));

    meshRef.current.position.copy(position.current);
    updatePlayerPosition(position.current);

    // Check proximity to rocks
    let closeRock = null;
    for (const rock of planetRocks) {
      if (!rock.mined) {
        const distance = position.current.distanceTo(rock.position);
        if (distance < 2) {
          closeRock = { id: rock.id, gemValue: rock.gemValue };
          break;
        }
      }
    }
    setNearRock(closeRock);
  });

  const handleMine = () => {
    if (nearRock && currentPlanet) {
      startMining(nearRock.id, currentPlanet, nearRock.gemValue);
    }
  };

  return (
    <>
      {/* Player astronaut - detailed model */}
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

      {/* Prompt to mine */}
      {nearRock && (
        <Html position={[position.current.x, position.current.y + 2, position.current.z]} center>
          <div style={{
            background: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '8px',
            fontSize: '16px',
            whiteSpace: 'nowrap',
            border: '2px solid #ffaa00'
          }}>
            Press SPACE to mine ({nearRock.gemValue} gems)
            <button
              onClick={handleMine}
              style={{
                marginLeft: '10px',
                padding: '5px 15px',
                background: '#ffaa00',
                color: '#000',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              MINE
            </button>
          </div>
        </Html>
      )}

      {/* Render planet rocks */}
      {planetRocks.map((rock) => (
        !rock.mined && (
          <mesh key={rock.id} position={rock.position} rotation={rock.rotation}>
            <dodecahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color={rock.color} />
          </mesh>
        )
      ))}
    </>
  );
}

function FollowCamera() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { playerPosition } = useSpaceGame();

  useFrame(() => {
    if (!cameraRef.current) return;
    
    // Position camera behind and above the player
    const offset = new THREE.Vector3(0, 6, 10);
    cameraRef.current.position.copy(playerPosition).add(offset);
    
    // Look at the player
    cameraRef.current.lookAt(playerPosition);
  });

  return <PerspectiveCamera ref={cameraRef} makeDefault fov={60} />;
}

export default function PlanetScene() {
  const { leavePlanet, currentPlanet } = useSpaceGame();
  const [touchMovement, setTouchMovement] = useState({ forward: false, backward: false, left: false, right: false });
  
  if (!currentPlanet) return null;
  
  const config = PLANET_CONFIGS[currentPlanet];
  const planetColor = config?.color || '#888888';

  // Handle touch movement
  const handleTouchMove = (direction: { forward: boolean; backward: boolean; left: boolean; right: boolean }) => {
    setTouchMovement(direction);
  };

  const keyMap = [
    { name: Controls.forward, keys: ['KeyW', 'ArrowUp'] },
    { name: Controls.backward, keys: ['KeyS', 'ArrowDown'] },
    { name: Controls.left, keys: ['KeyA', 'ArrowLeft'] },
    { name: Controls.right, keys: ['KeyD', 'ArrowRight'] },
  ];

  return (
    <KeyboardControls map={keyMap}>
      <FollowCamera />

      {/* Ambient light */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 10]} intensity={1} />

      {/* Planet surface/ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[20, 32]} />
        <meshStandardMaterial color={planetColor} />
      </mesh>

      {/* Planet player */}
      <PlanetPlayer touchMovement={touchMovement} />

      {/* Mining mini-game */}
      <MiningModal />

      {/* Touch Controls for iPad/Mobile */}
      <TouchControls 
        onMove={handleTouchMove}
        showUpDown={false}
      />

      {/* HUD */}
      <Html fullscreen>
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          color: 'white',
          fontSize: '20px',
          background: 'rgba(0, 0, 0, 0.7)',
          padding: '15px',
          borderRadius: '10px'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>
            {config?.displayName || 'Unknown Planet'}
          </div>
          <div style={{ fontSize: '14px', color: '#aaa' }}>
            WASD to move
          </div>
        </div>

        {/* Return to space button */}
        <button
          onClick={leavePlanet}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            padding: '15px 30px',
            background: '#00aaff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '18px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Return to Space
        </button>
      </Html>
    </KeyboardControls>
  );
}

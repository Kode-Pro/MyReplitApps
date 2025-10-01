import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import SpaceGame from "./components/game/SpaceGame";
import { useSpaceGame } from "./lib/stores/useSpaceGame";

// Define control keys for the spaceship game
enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  up = 'up',
  down = 'down',
}

const controls = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.backward, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.left, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.right, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.up, keys: ["KeyQ"] },
  { name: Controls.down, keys: ["KeyE"] },
];

// Main App component
function App() {
  const { gameState, startGame, resetGame, gems } = useSpaceGame();

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Menu Screen */}
      {gameState === 'menu' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(0, 0, 17, 0.9)',
          zIndex: 10,
          color: 'white',
          fontFamily: 'Inter, sans-serif'
        }}>
          <h1 style={{ fontSize: '4rem', marginBottom: '2rem', textShadow: '0 0 20px #ffaa00' }}>
            💎 PLANET MINER 💎
          </h1>
          <p style={{ fontSize: '1.2rem', marginBottom: '3rem', color: '#aaa' }}>
            Land on planets and mine gems with your pickaxe!
          </p>
          <button
            onClick={startGame}
            style={{
              fontSize: '1.5rem',
              padding: '1rem 3rem',
              backgroundColor: '#00ffff',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            PLAY
          </button>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'gameOver' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(0, 0, 17, 0.9)',
          zIndex: 10,
          color: 'white',
          fontFamily: 'Inter, sans-serif'
        }}>
          <h1 style={{ fontSize: '4rem', marginBottom: '1rem', color: '#ff0000', textShadow: '0 0 20px #ff0000' }}>
            GAME OVER
          </h1>
          <p style={{ fontSize: '2rem', marginBottom: '3rem', color: '#fff' }}>
            💎 Gems Collected: {gems}
          </p>
          <button
            onClick={resetGame}
            style={{
              fontSize: '1.5rem',
              padding: '1rem 3rem',
              backgroundColor: '#00ffff',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            RESTART
          </button>
        </div>
      )}

      <KeyboardControls map={controls}>
        <Canvas
          shadows
          camera={{
            position: [0, 5, 10],
            fov: 75,
            near: 0.1,
            far: 1000
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (event) => {
              event.preventDefault();
              console.log('WebGL context lost, attempting to restore...');
            });
            
            gl.domElement.addEventListener('webglcontextrestored', () => {
              console.log('WebGL context restored');
            });
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            alpha: false,
            stencil: false,
            depth: true,
            failIfMajorPerformanceCaveat: false
          }}
        >
          <color attach="background" args={["#000011"]} />
          
          {/* Lighting */}
          <ambientLight intensity={0.3} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          
          <Suspense fallback={null}>
            <SpaceGame />
          </Suspense>
        </Canvas>
      </KeyboardControls>
    </div>
  );
}

export default App;

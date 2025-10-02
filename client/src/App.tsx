import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useEffect } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import SpaceGame from "./components/game/SpaceGame";
import TouchControls from "./components/game/TouchControls";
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
  const { gameState, startGame, resetGame, gems, shipColor, astronautColor, setShipColor, setAstronautColor } = useSpaceGame();
  const [showTutorial, setShowTutorial] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);

  const handleStartGame = () => {
    setShowTutorial(false);
    startGame();
  };

  // Ensure tutorial closes when game starts
  useEffect(() => {
    if (gameState === 'playing') {
      setShowTutorial(false);
    }
  }, [gameState]);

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
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={handleStartGame}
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
            <button
              onClick={() => setShowTutorial(true)}
              style={{
                fontSize: '1.5rem',
                padding: '1rem 3rem',
                backgroundColor: '#ffaa00',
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
              TUTORIAL
            </button>
            <button
              onClick={() => setShowCustomization(true)}
              style={{
                fontSize: '1.5rem',
                padding: '1rem 3rem',
                backgroundColor: '#ff00ff',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              CUSTOM CHARACTER
            </button>
          </div>
        </div>
      )}

      {/* Tutorial Screen */}
      {showTutorial && (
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
          backgroundColor: 'rgba(0, 0, 17, 0.95)',
          zIndex: 15,
          color: 'white',
          fontFamily: 'Inter, sans-serif'
        }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '2rem', textShadow: '0 0 20px #ffaa00' }}>
            📚 HOW TO PLAY
          </h1>
          
          <div style={{ 
            maxWidth: '800px', 
            padding: '2rem', 
            backgroundColor: 'rgba(0, 50, 100, 0.3)',
            borderRadius: '12px',
            marginBottom: '2rem'
          }}>
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#00ffff' }}>
                💎 Collecting Space Rocks
              </h2>
              <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: '#ddd' }}>
                • Fly your spaceship to different planets in the solar system<br/>
                • Get close to a planet and press the <strong>LAND</strong> button when it appears<br/>
                • Use <strong>WASD keys</strong> to walk around on the planet surface<br/>
                • Click on glowing rocks to mine them and collect gems<br/>
                • Different planets have different colored rocks worth different gems!
              </p>
            </div>

            <div>
              <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#ff6666' }}>
                🚀 Avoiding Enemy Spaceships
              </h2>
              <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: '#ddd' }}>
                • Watch out for red enemy spaceships flying around!<br/>
                • If an enemy ship touches you, you'll take damage<br/>
                • Use <strong>WASD keys</strong> to move and <strong>Q/E keys</strong> to go up/down<br/>
                • Right-click and drag your mouse to look around and change direction<br/>
                • Keep moving to dodge enemies and stay alive!
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowTutorial(false)}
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
            GOT IT!
          </button>
        </div>
      )}

      {/* Character Customization Screen */}
      {showCustomization && (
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
          backgroundColor: 'rgba(0, 0, 17, 0.95)',
          zIndex: 15,
          color: 'white',
          fontFamily: 'Inter, sans-serif'
        }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '2rem', textShadow: '0 0 20px #ff00ff' }}>
            🎨 CUSTOM CHARACTER
          </h1>
          
          <div style={{ 
            maxWidth: '600px', 
            padding: '2rem', 
            backgroundColor: 'rgba(100, 0, 100, 0.3)',
            borderRadius: '12px',
            marginBottom: '2rem'
          }}>
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#00ffff' }}>
                🚀 Spaceship Color
              </h2>
              <div style={{ marginBottom: '1rem', color: '#ddd' }}>
                Current Color: <span style={{ 
                  display: 'inline-block', 
                  width: '40px', 
                  height: '20px', 
                  backgroundColor: shipColor, 
                  border: '2px solid white',
                  marginLeft: '10px',
                  verticalAlign: 'middle'
                }} />
              </div>
              <input 
                type="color" 
                value={shipColor} 
                onChange={(e) => setShipColor(e.target.value)}
                style={{
                  width: '100%',
                  height: '50px',
                  cursor: 'pointer',
                  border: '2px solid white',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#ffaa00' }}>
                👤 Astronaut Color
              </h2>
              <div style={{ marginBottom: '1rem', color: '#ddd' }}>
                Current Color: <span style={{ 
                  display: 'inline-block', 
                  width: '40px', 
                  height: '20px', 
                  backgroundColor: astronautColor, 
                  border: '2px solid white',
                  marginLeft: '10px',
                  verticalAlign: 'middle'
                }} />
              </div>
              <input 
                type="color" 
                value={astronautColor} 
                onChange={(e) => setAstronautColor(e.target.value)}
                style={{
                  width: '100%',
                  height: '50px',
                  cursor: 'pointer',
                  border: '2px solid white',
                  borderRadius: '8px'
                }}
              />
            </div>
          </div>

          <button
            onClick={() => setShowCustomization(false)}
            style={{
              fontSize: '1.5rem',
              padding: '1rem 3rem',
              backgroundColor: '#ff00ff',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            DONE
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

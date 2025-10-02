import { useEffect } from "react";
import { PerspectiveCamera, Html } from "@react-three/drei";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

export default function JupiterScene() {
  const { leaveJupiter, gasButtons, spawnGasButton, clickGasButton, gas } = useSpaceGame();

  useEffect(() => {
    const interval = setInterval(() => {
      spawnGasButton();
    }, 800);

    return () => clearInterval(interval);
  }, [spawnGasButton]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (gasButtons.length > 0) {
        const oldestButton = gasButtons[0];
        clickGasButton(oldestButton.id);
      }
    }, 3000);

    return () => clearTimeout(timeout);
  }, [gasButtons, clickGasButton]);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 30]} />
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 0, 0]} intensity={3} color="#DAA520" />

      <mesh position={[0, 0, -20]}>
        <sphereGeometry args={[15, 64, 64]} />
        <meshStandardMaterial 
          color="#DAA520"
          emissive="#DAA520"
          emissiveIntensity={0.3}
        />
      </mesh>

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
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          Gas Collected: {gas}
        </div>

        <div style={{ 
          position: 'absolute', 
          top: '80px', 
          left: '50%', 
          transform: 'translateX(-50%)',
          background: 'rgba(218,165,32,0.8)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '8px',
          fontSize: '18px',
          textAlign: 'center'
        }}>
          Click the buttons before they disappear!
        </div>

        {gasButtons.map(button => (
          <button
            key={button.id}
            onClick={() => clickGasButton(button.id)}
            style={{
              position: 'absolute',
              left: `${button.x}%`,
              top: `${button.y}%`,
              padding: '15px 30px',
              fontSize: '20px',
              background: '#DAA520',
              color: 'white',
              border: '3px solid white',
              borderRadius: '50%',
              cursor: 'pointer',
              fontWeight: 'bold',
              animation: 'pulse 0.5s infinite'
            }}
          >
            CLICK!
          </button>
        ))}

        <button
          onClick={leaveJupiter}
          style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            padding: '12px 24px',
            fontSize: '18px',
            background: '#DAA520',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Leave Jupiter
        </button>

        <style>{`
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
        `}</style>
      </Html>
    </>
  );
}

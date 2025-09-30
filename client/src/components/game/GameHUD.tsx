import { Html } from "@react-three/drei";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";

export default function GameHUD() {
  const { score, health, resetGame } = useSpaceGame();
  const { toggleMute, isMuted } = useAudio();

  return (
    <Html fullscreen>
      <div 
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          color: 'white',
          fontSize: '24px',
          fontFamily: 'Arial, sans-serif',
          textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
          zIndex: 100,
          background: 'rgba(0,0,0,0.5)',
          padding: '10px 20px',
          borderRadius: '10px',
          border: '1px solid rgba(255,255,255,0.2)'
        }}
      >
        <div>Score: {score}</div>
        <div style={{ color: health > 50 ? '#44ff44' : health > 25 ? '#ffaa00' : '#ff4444' }}>
          Health: {health}%
        </div>
        <div style={{ fontSize: '14px', marginTop: '10px', color: '#cccccc' }}>
          WASD / Arrow Keys: Move<br/>
          Q/E: Up/Down
        </div>
      </div>
      
      {/* Game controls */}
      <div 
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          zIndex: 100
        }}
      >
        <button
          onClick={toggleMute}
          style={{
            padding: '10px 15px',
            marginRight: '10px',
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>
        
        <button
          onClick={resetGame}
          style={{
            padding: '10px 15px',
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Reset
        </button>
      </div>
    </Html>
  );
}

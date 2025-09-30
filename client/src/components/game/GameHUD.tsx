import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";
import { EARTH_POSITION } from "./Earth";

const LANDING_DISTANCE = 15;

export default function GameHUD() {
  const { score, health, resetGame, spaceshipPosition, landOnEarth } = useSpaceGame();
  const { toggleMute, isMuted } = useAudio();
  
  const distanceToEarth = spaceshipPosition.distanceTo(EARTH_POSITION);
  const canLand = distanceToEarth < LANDING_DISTANCE;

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

      {/* Landing prompt */}
      {canLand && (
        <div
          style={{
            position: 'absolute',
            bottom: '30%',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            background: 'rgba(0, 50, 100, 0.9)',
            color: 'white',
            padding: '20px 40px',
            borderRadius: '12px',
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
            border: '2px solid #00ffff',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.5)'
          }}
        >
          <div style={{ marginBottom: '10px', color: '#00ffff' }}>
            🌍 Earth Landing Zone
          </div>
          <button
            onClick={landOnEarth}
            style={{
              padding: '10px 30px',
              backgroundColor: '#00ffff',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)'
            }}
          >
            LAND ON EARTH
          </button>
        </div>
      )}
      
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

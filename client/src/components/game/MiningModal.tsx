import { useEffect } from "react";
import { Html } from "@react-three/drei";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

export default function MiningModal() {
  const { miningState, tapMine, cancelMining, pickaxeLevel } = useSpaceGame();

  // Handle spacebar for tapping
  useEffect(() => {
    if (!miningState.isActive) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        tapMine();
      } else if (e.code === 'Escape') {
        cancelMining();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [miningState.isActive, tapMine, cancelMining]);

  if (!miningState.isActive) return null;

  const progress = (miningState.currentTaps / miningState.requiredTaps) * 100;

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            padding: '40px',
            borderRadius: '20px',
            textAlign: 'center',
            minWidth: '400px',
            border: '3px solid #ffaa00',
            boxShadow: '0 0 30px rgba(255, 170, 0, 0.5)'
          }}
        >
          <div style={{
            fontSize: '32px',
            color: '#ffaa00',
            marginBottom: '20px',
            fontWeight: 'bold'
          }}>
            ⛏️ MINING ⛏️
          </div>

          <div style={{
            fontSize: '20px',
            color: 'white',
            marginBottom: '30px'
          }}>
            Tap SPACE or click below to mine!
          </div>

          <div style={{
            background: '#0f0f0f',
            borderRadius: '10px',
            padding: '5px',
            marginBottom: '20px'
          }}>
            <div
              style={{
                background: 'linear-gradient(90deg, #ffaa00 0%, #ff6600 100%)',
                height: '40px',
                borderRadius: '8px',
                width: `${progress}%`,
                transition: 'width 0.1s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold'
              }}
            >
              {progress > 10 && `${Math.floor(progress)}%`}
            </div>
          </div>

          <div style={{
            color: '#aaa',
            fontSize: '18px',
            marginBottom: '20px'
          }}>
            {miningState.currentTaps} / {miningState.requiredTaps} taps
          </div>

          <button
            onClick={tapMine}
            style={{
              padding: '20px 60px',
              background: '#ffaa00',
              color: '#000',
              border: 'none',
              borderRadius: '10px',
              fontSize: '24px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginBottom: '15px',
              width: '100%',
              transition: 'transform 0.1s'
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            TAP TO MINE
          </button>

          <div style={{
            color: '#888',
            fontSize: '14px',
            marginTop: '15px'
          }}>
            Pickaxe Level: {pickaxeLevel} | Reward: {miningState.gemValue} 💎
          </div>

          <button
            onClick={cancelMining}
            style={{
              padding: '10px 30px',
              background: 'transparent',
              color: '#888',
              border: '1px solid #444',
              borderRadius: '5px',
              fontSize: '14px',
              cursor: 'pointer',
              marginTop: '15px'
            }}
          >
            Cancel (ESC)
          </button>
        </div>
      </div>
    </Html>
  );
}

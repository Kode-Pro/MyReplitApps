import { useState, useEffect, useRef } from "react";

interface TouchControlsProps {
  onMove: (direction: { forward: boolean; backward: boolean; left: boolean; right: boolean; up?: boolean; down?: boolean }) => void;
  onRotate?: (deltaX: number, deltaY: number) => void;
  showUpDown?: boolean;
  showAttack?: boolean;
  onAttack?: () => void;
}

export default function TouchControls({ onMove, onRotate, showUpDown = false, showAttack = false, onAttack }: TouchControlsProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeButtons, setActiveButtons] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
  });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const rotationAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTouch = () => {
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      setIsTouchDevice(hasTouch);
    };
    checkTouch();
  }, []);

  useEffect(() => {
    onMove(activeButtons);
  }, [activeButtons, onMove]);

  const handleButtonDown = (direction: keyof typeof activeButtons) => {
    setActiveButtons(prev => ({ ...prev, [direction]: true }));
  };

  const handleButtonUp = (direction: keyof typeof activeButtons) => {
    setActiveButtons(prev => ({ ...prev, [direction]: false }));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!onRotate) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!onRotate || !touchStartRef.current) return;
    const touch = e.touches[0];
    const deltaX = (touch.clientX - touchStartRef.current.x) * 0.01;
    const deltaY = (touch.clientY - touchStartRef.current.y) * 0.01;
    onRotate(deltaX, deltaY);
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  if (!isTouchDevice) {
    return null;
  }

  const buttonStyle: React.CSSProperties = {
    width: '70px',
    height: '70px',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    border: '2px solid rgba(255, 255, 255, 0.6)',
    borderRadius: '12px',
    color: 'white',
    fontSize: '24px',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none' as const,
    touchAction: 'none' as const,
    cursor: 'pointer',
  };

  const activeButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    backgroundColor: 'rgba(0, 255, 255, 0.5)',
    border: '2px solid rgba(0, 255, 255, 1)',
  };

  return (
    <>
      {/* D-Pad Controls - Bottom Left */}
      <div style={{
        position: 'fixed',
        bottom: '40px',
        left: '40px',
        display: 'grid',
        gridTemplateColumns: '70px 70px 70px',
        gridTemplateRows: '70px 70px 70px',
        gap: '10px',
        zIndex: 1000,
        pointerEvents: 'auto',
      }}>
        {/* Up */}
        <div style={{ gridColumn: '2', gridRow: '1' }}>
          <div
            style={activeButtons.forward ? activeButtonStyle : buttonStyle}
            onTouchStart={() => handleButtonDown('forward')}
            onTouchEnd={() => handleButtonUp('forward')}
            onTouchCancel={() => handleButtonUp('forward')}
          >
            ▲
          </div>
        </div>

        {/* Left */}
        <div style={{ gridColumn: '1', gridRow: '2' }}>
          <div
            style={activeButtons.left ? activeButtonStyle : buttonStyle}
            onTouchStart={() => handleButtonDown('left')}
            onTouchEnd={() => handleButtonUp('left')}
            onTouchCancel={() => handleButtonUp('left')}
          >
            ◀
          </div>
        </div>

        {/* Down */}
        <div style={{ gridColumn: '2', gridRow: '2' }}>
          <div
            style={activeButtons.backward ? activeButtonStyle : buttonStyle}
            onTouchStart={() => handleButtonDown('backward')}
            onTouchEnd={() => handleButtonUp('backward')}
            onTouchCancel={() => handleButtonUp('backward')}
          >
            ▼
          </div>
        </div>

        {/* Right */}
        <div style={{ gridColumn: '3', gridRow: '2' }}>
          <div
            style={activeButtons.right ? activeButtonStyle : buttonStyle}
            onTouchStart={() => handleButtonDown('right')}
            onTouchEnd={() => handleButtonUp('right')}
            onTouchCancel={() => handleButtonUp('right')}
          >
            ▶
          </div>
        </div>
      </div>

      {/* Up/Down Controls - Bottom Right (for space flight) */}
      {showUpDown && (
        <div style={{
          position: 'fixed',
          bottom: '40px',
          right: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 1000,
          pointerEvents: 'auto',
        }}>
          <div
            style={activeButtons.up ? activeButtonStyle : buttonStyle}
            onTouchStart={() => handleButtonDown('up')}
            onTouchEnd={() => handleButtonUp('up')}
            onTouchCancel={() => handleButtonUp('up')}
          >
            ⬆
          </div>
          <div
            style={activeButtons.down ? activeButtonStyle : buttonStyle}
            onTouchStart={() => handleButtonDown('down')}
            onTouchEnd={() => handleButtonUp('down')}
            onTouchCancel={() => handleButtonUp('down')}
          >
            ⬇
          </div>
        </div>
      )}

      {/* Attack Button - Top Right */}
      {showAttack && onAttack && (
        <div style={{
          position: 'fixed',
          top: '120px',
          right: '40px',
          zIndex: 1000,
          pointerEvents: 'auto',
        }}>
          <div
            style={{
              ...buttonStyle,
              width: '90px',
              height: '90px',
              backgroundColor: 'rgba(255, 100, 100, 0.4)',
              border: '3px solid rgba(255, 100, 100, 0.8)',
            }}
            onTouchStart={onAttack}
          >
            ⚔️
          </div>
        </div>
      )}

      {/* Swipe Area for Camera Rotation - Center of Screen */}
      {onRotate && (
        <div
          ref={rotationAreaRef}
          style={{
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            zIndex: 999,
            pointerEvents: 'auto',
            touchAction: 'none',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        />
      )}
    </>
  );
}

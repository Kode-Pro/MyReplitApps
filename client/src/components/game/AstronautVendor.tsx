import { useState, useEffect } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

interface ShopUIProps {
  onClose: () => void;
}

function ShopUI({ onClose }: ShopUIProps) {
  const { score, buyItem, leaveEarth } = useSpaceGame();

  const items = [
    { id: 'speedBoost' as const, name: 'Speed Boost', cost: 10, description: 'Increase ship speed' },
    { id: 'shield' as const, name: 'Shield', cost: 15, description: 'Extra protection' },
    { id: 'rapidFire' as const, name: 'Rapid Fire', cost: 20, description: 'Faster shooting' }
  ];

  const handleBuy = (item: typeof items[0]) => {
    buyItem(item.id, item.cost);
  };

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'rgba(0, 0, 17, 0.95)',
      border: '2px solid #00ffff',
      borderRadius: '12px',
      padding: '2rem',
      color: 'white',
      fontFamily: 'Inter, sans-serif',
      minWidth: '400px',
      zIndex: 100
    }}>
      <h2 style={{ margin: '0 0 1rem 0', color: '#00ffff' }}>Space Shop</h2>
      <p style={{ margin: '0 0 1.5rem 0', color: '#aaa' }}>
        Your Rocks: {score}
      </p>

      <div style={{ marginBottom: '1.5rem' }}>
        {items.map(item => (
          <div key={item.id} style={{
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            padding: '1rem',
            marginBottom: '0.5rem',
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: 'bold', color: '#00ffff' }}>{item.name}</div>
              <div style={{ fontSize: '0.9rem', color: '#aaa' }}>{item.description}</div>
            </div>
            <button
              onClick={() => handleBuy(item)}
              disabled={score < item.cost}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: score >= item.cost ? '#00ffff' : '#555',
                color: score >= item.cost ? '#000' : '#999',
                border: 'none',
                borderRadius: '6px',
                cursor: score >= item.cost ? 'pointer' : 'not-allowed',
                fontWeight: 'bold'
              }}
            >
              {item.cost} Rocks
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button
          onClick={onClose}
          style={{
            flex: 1,
            padding: '0.75rem',
            backgroundColor: '#444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Close
        </button>
        <button
          onClick={leaveEarth}
          style={{
            flex: 1,
            padding: '0.75rem',
            backgroundColor: '#00ffff',
            color: '#000',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Return to Space
        </button>
      </div>
    </div>
  );
}

export default function AstronautVendor() {
  const { playerPosition } = useSpaceGame();
  const [showShop, setShowShop] = useState(false);
  
  const vendorPosition = new THREE.Vector3(-3, 1, 5);
  const distance = playerPosition.distanceTo(vendorPosition);
  const isNearby = distance < 3;

  // Listen for 'E' key to open shop when nearby
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'e' || event.key === 'E') {
        if (isNearby && !showShop) {
          setShowShop(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isNearby, showShop]);

  return (
    <>
      <group position={vendorPosition}>
        {/* Vendor astronaut body */}
        <mesh position={[0, 0.5, 0]}>
          <capsuleGeometry args={[0.3, 0.8, 8, 16]} />
          <meshStandardMaterial color="#ffaa00" />
        </mesh>

        {/* Helmet */}
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshStandardMaterial color="#ffcc44" />
        </mesh>

        {/* Visor */}
        <mesh position={[0, 1.2, 0.3]}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial 
            color="#333388" 
            transparent 
            opacity={0.8}
            metalness={0.9}
          />
        </mesh>

        {/* Backpack */}
        <mesh position={[0, 0.7, -0.4]}>
          <boxGeometry args={[0.5, 0.6, 0.3]} />
          <meshStandardMaterial color="#ff8800" />
        </mesh>

        {/* Arms */}
        <mesh position={[-0.4, 0.5, 0]} rotation={[0, 0, 0.5]}>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color="#ffaa00" />
        </mesh>
        <mesh position={[0.4, 0.5, 0]} rotation={[0, 0, -0.5]}>
          <capsuleGeometry args={[0.1, 0.5, 4, 8]} />
          <meshStandardMaterial color="#ffaa00" />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.2, -0.3, 0]}>
          <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
          <meshStandardMaterial color="#ffbb22" />
        </mesh>
        <mesh position={[0.2, -0.3, 0]}>
          <capsuleGeometry args={[0.12, 0.6, 4, 8]} />
          <meshStandardMaterial color="#ffbb22" />
        </mesh>

        {/* Indicator when nearby */}
        {isNearby && (
          <mesh position={[0, 2.5, 0]}>
            <ringGeometry args={[0.3, 0.4, 32]} />
            <meshBasicMaterial color="#00ff00" side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* Show shop UI when nearby */}
      {isNearby && !showShop && (
        <Html fullscreen>
          <div style={{
            position: 'fixed',
            bottom: '20%',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0, 0, 17, 0.9)',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '8px',
            fontFamily: 'Inter, sans-serif',
            zIndex: 100
          }}>
            <p style={{ margin: '0 0 0.5rem 0' }}>Press E to talk to vendor</p>
            <button
              onClick={() => setShowShop(true)}
              style={{
                padding: '0.5rem 1.5rem',
                backgroundColor: '#00ffff',
                color: '#000',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                width: '100%'
              }}
            >
              Open Shop
            </button>
          </div>
        </Html>
      )}

      {/* Shop UI */}
      {showShop && (
        <Html fullscreen>
          <ShopUI onClose={() => setShowShop(false)} />
        </Html>
      )}
    </>
  );
}

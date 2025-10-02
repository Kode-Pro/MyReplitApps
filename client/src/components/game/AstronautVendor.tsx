import { useState, useEffect } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

interface ShopUIProps {
  onClose: () => void;
}

function ShopUI({ onClose }: ShopUIProps) {
  const { gems, gas, pickaxeLevel, swordLevel, buyPickaxe, buySword, leaveEarth } = useSpaceGame();

  // Pickaxe upgrade tiers
  const pickaxes = [
    { level: 2, name: 'Iron Pickaxe', cost: 10, description: 'Mine 2 taps faster' },
    { level: 3, name: 'Steel Pickaxe', cost: 25, description: 'Mine 4 taps faster' },
    { level: 4, name: 'Diamond Pickaxe', cost: 50, description: 'Mine 6 taps faster' },
    { level: 5, name: 'Quantum Pickaxe', cost: 100, description: 'Mine 8 taps faster' },
  ];

  // Sword upgrade tiers
  const swords = [
    { level: 2, name: 'Iron Sword', cost: 15, description: 'Deals 10 damage' },
    { level: 3, name: 'Steel Sword', cost: 35, description: 'Deals 15 damage' },
    { level: 4, name: 'Diamond Sword', cost: 60, description: 'Deals 20 damage' },
    { level: 5, name: 'Plasma Sword', cost: 100, description: 'Deals 25 damage' },
  ];

  const nextPickaxe = pickaxes.find(p => p.level === pickaxeLevel + 1);
  const nextSword = swords.find(s => s.level === swordLevel + 1);

  const handleBuyPickaxe = () => {
    if (nextPickaxe) {
      buyPickaxe(nextPickaxe.cost);
    }
  };

  const handleBuySword = () => {
    if (nextSword) {
      buySword(nextSword.cost);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'rgba(0, 17, 17, 0.95)',
      border: '3px solid #ffaa00',
      borderRadius: '16px',
      padding: '2rem',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      minWidth: '450px',
      zIndex: 100,
      boxShadow: '0 0 40px rgba(255, 170, 0, 0.4)'
    }}>
      <h2 style={{ margin: '0 0 1rem 0', color: '#ffaa00', fontSize: '28px' }}>🛒 Earth Shop</h2>
      <div style={{ display: 'flex', gap: '2rem', margin: '0 0 1.5rem 0', color: '#aaa', fontSize: '18px' }}>
        <div>💎 Gems: <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>{gems}</span></div>
        <div>⛽ Gas: <span style={{ color: '#DAA520', fontWeight: 'bold' }}>{gas}</span></div>
      </div>
      
      <h3 style={{ margin: '0 0 0.5rem 0', color: '#ffaa00', fontSize: '20px' }}>⛏️ Pickaxe Upgrades</h3>
      <p style={{ margin: '0 0 1rem 0', color: '#00ffff', fontSize: '14px' }}>
        Current Level: {pickaxeLevel}
      </p>

      {nextPickaxe ? (
        <div style={{
          backgroundColor: 'rgba(255, 170, 0, 0.15)',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          borderRadius: '12px',
          border: '2px solid #ffaa00'
        }}>
          <div style={{ fontWeight: 'bold', color: '#ffaa00', fontSize: '20px', marginBottom: '0.5rem' }}>
            {nextPickaxe.name}
          </div>
          <div style={{ fontSize: '16px', color: '#ccc', marginBottom: '1rem' }}>
            {nextPickaxe.description}
          </div>
          <button
            onClick={handleBuyPickaxe}
            disabled={gems < nextPickaxe.cost}
            style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: gems >= nextPickaxe.cost ? '#ffaa00' : '#555',
              color: gems >= nextPickaxe.cost ? '#000' : '#999',
              border: 'none',
              borderRadius: '8px',
              cursor: gems >= nextPickaxe.cost ? 'pointer' : 'not-allowed',
              fontWeight: 'bold',
              fontSize: '18px',
              transition: 'transform 0.1s'
            }}
            onMouseEnter={(e) => gems >= nextPickaxe.cost && (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            💎 Buy for {nextPickaxe.cost} Gems
          </button>
        </div>
      ) : (
        <div style={{
          backgroundColor: 'rgba(0, 255, 0, 0.15)',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          borderRadius: '12px',
          border: '2px solid #00ff00',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', color: '#00ff00', fontWeight: 'bold' }}>
            🏆 MAX LEVEL REACHED!
          </div>
          <div style={{ fontSize: '16px', color: '#aaa', marginTop: '0.5rem' }}>
            You have the best pickaxe available
          </div>
        </div>
      )}

      <h3 style={{ margin: '1.5rem 0 0.5rem 0', color: '#ff6666', fontSize: '20px' }}>⚔️ Sword Upgrades</h3>
      <p style={{ margin: '0 0 1rem 0', color: '#00ffff', fontSize: '14px' }}>
        Current Level: {swordLevel}
      </p>

      {nextSword ? (
        <div style={{
          backgroundColor: 'rgba(218, 165, 32, 0.15)',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          borderRadius: '12px',
          border: '2px solid #DAA520'
        }}>
          <div style={{ fontWeight: 'bold', color: '#DAA520', fontSize: '20px', marginBottom: '0.5rem' }}>
            {nextSword.name}
          </div>
          <div style={{ fontSize: '16px', color: '#ccc', marginBottom: '1rem' }}>
            {nextSword.description}
          </div>
          <button
            onClick={handleBuySword}
            disabled={gas < nextSword.cost}
            style={{
              width: '100%',
              padding: '1rem',
              backgroundColor: gas >= nextSword.cost ? '#DAA520' : '#555',
              color: gas >= nextSword.cost ? '#000' : '#999',
              border: 'none',
              borderRadius: '8px',
              cursor: gas >= nextSword.cost ? 'pointer' : 'not-allowed',
              fontWeight: 'bold',
              fontSize: '18px',
              transition: 'transform 0.1s'
            }}
            onMouseEnter={(e) => gas >= nextSword.cost && (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            ⛽ Buy for {nextSword.cost} Gas
          </button>
        </div>
      ) : (
        <div style={{
          backgroundColor: 'rgba(0, 255, 0, 0.15)',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          borderRadius: '12px',
          border: '2px solid #00ff00',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '24px', color: '#00ff00', fontWeight: 'bold' }}>
            🏆 MAX LEVEL REACHED!
          </div>
          <div style={{ fontSize: '16px', color: '#aaa', marginTop: '0.5rem' }}>
            You have the best sword available
          </div>
        </div>
      )}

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
            backgroundColor: 'rgba(0, 17, 17, 0.9)',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '8px',
            fontFamily: 'Arial, sans-serif',
            zIndex: 100,
            border: '2px solid #ffaa00'
          }}>
            <p style={{ margin: '0 0 0.5rem 0' }}>Press E to talk to vendor</p>
            <button
              onClick={() => setShowShop(true)}
              style={{
                padding: '0.5rem 1.5rem',
                backgroundColor: '#ffaa00',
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

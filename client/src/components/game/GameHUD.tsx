import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";
import { planets } from "./SolarSystem";
import { PLANET_CONFIGS } from "../../lib/planetConfig";

const LANDING_DISTANCE = 20;
const SUN_POSITION = new THREE.Vector3(0, 0, 0);

export default function GameHUD() {
  const { gems, health, resetGame, spaceshipPosition, landOnEarth, landOnPlanet, landOnCyclos, landOnJupiter, pickaxeLevel, swordLevel, gas } = useSpaceGame();
  const { toggleMute, isMuted } = useAudio();
  const currentTime = useThree(state => state.clock.elapsedTime);
  
  const distanceToSun = spaceshipPosition.distanceTo(SUN_POSITION);
  
  // Calculate current planet positions based on orbital motion (using same time source as SolarSystem)
  
  // Find Earth position and check landing distance
  const earthPlanet = planets.find(p => p.name === 'Earth');
  let canLandEarth = false;
  if (earthPlanet) {
    const angle = currentTime * earthPlanet.speed;
    const earthPos = new THREE.Vector3(
      Math.cos(angle) * earthPlanet.orbitRadius,
      0,
      Math.sin(angle) * earthPlanet.orbitRadius
    );
    canLandEarth = spaceshipPosition.distanceTo(earthPos) < LANDING_DISTANCE;
  }
  
  // Check for Cyclos
  const cyclosPlanet = planets.find(p => p.name === 'Cyclos');
  let canLandCyclos = false;
  if (cyclosPlanet) {
    const angle = currentTime * cyclosPlanet.speed;
    const cyclosPos = new THREE.Vector3(
      Math.cos(angle) * cyclosPlanet.orbitRadius,
      0,
      Math.sin(angle) * cyclosPlanet.orbitRadius
    );
    canLandCyclos = spaceshipPosition.distanceTo(cyclosPos) < LANDING_DISTANCE;
  }

  // Check for Jupiter
  const jupiterPlanet = planets.find(p => p.name === 'Jupiter');
  let canLandJupiter = false;
  if (jupiterPlanet) {
    const angle = currentTime * jupiterPlanet.speed;
    const jupiterPos = new THREE.Vector3(
      Math.cos(angle) * jupiterPlanet.orbitRadius,
      0,
      Math.sin(angle) * jupiterPlanet.orbitRadius
    );
    canLandJupiter = spaceshipPosition.distanceTo(jupiterPos) < LANDING_DISTANCE;
  }

  // Check which mineable planet is nearby
  const nearbyPlanet = planets
    .filter(p => p.name !== 'Earth' && p.name !== 'Cyclos' && p.name !== 'Jupiter' && PLANET_CONFIGS[p.name.toLowerCase()])
    .map(planet => {
      const angle = currentTime * planet.speed;
      const planetPos = new THREE.Vector3(
        Math.cos(angle) * planet.orbitRadius,
        0,
        Math.sin(angle) * planet.orbitRadius
      );
      return {
        name: planet.name,
        distance: spaceshipPosition.distanceTo(planetPos)
      };
    })
    .find(p => p.distance < LANDING_DISTANCE) || null;

  const handlePlanetLand = () => {
    if (!nearbyPlanet) return;
    const planetKey = nearbyPlanet.name.toLowerCase() as 'venus' | 'mercury' | 'mars' | 'uranus' | 'neptune';
    landOnPlanet(planetKey);
  };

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
        <div>💎 Gems: {gems}</div>
        <div style={{ color: health > 50 ? '#44ff44' : health > 25 ? '#ffaa00' : '#ff4444' }}>
          Health: {health}%
        </div>
        <div style={{ fontSize: '16px', marginTop: '10px', color: '#ffaa00' }}>
          ⛏️ Pickaxe Level: {pickaxeLevel}
        </div>
        <div style={{ fontSize: '16px', marginTop: '5px', color: '#ff6666' }}>
          ⚔️ Sword Level: {swordLevel}
        </div>
        <div style={{ fontSize: '16px', marginTop: '5px', color: '#DAA520' }}>
          ⛽ Gas: {gas}
        </div>
        <div style={{ fontSize: '14px', marginTop: '10px', color: '#cccccc' }}>
          WASD / Arrow Keys: Move<br/>
          Q/E: Up/Down
        </div>
        <div style={{ fontSize: '16px', marginTop: '10px', color: distanceToSun < 30 ? '#ff4444' : '#ffaa00' }}>
          ☀️ Sun: {distanceToSun.toFixed(0)} units {distanceToSun < 30 ? '⚠️ DANGER!' : ''}
        </div>
      </div>

      {/* Earth landing prompt */}
      {canLandEarth && (
        <div
          style={{
            position: 'fixed',
            bottom: '30%',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'rgba(0, 50, 100, 0.95)',
            color: 'white',
            padding: '20px 40px',
            borderRadius: '12px',
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
            border: '3px solid #00ffff',
            boxShadow: '0 0 30px rgba(0, 255, 255, 0.8)'
          }}
        >
          <div style={{ marginBottom: '15px', color: '#00ffff', fontSize: '24px', fontWeight: 'bold' }}>
            🌍 EARTH - SHOP
          </div>
          <button
            onClick={landOnEarth}
            style={{
              padding: '15px 40px',
              backgroundColor: '#00ffff',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.2s'
            }}
          >
            LAND ON EARTH
          </button>
        </div>
      )}

      {/* Planet landing prompt */}
      {nearbyPlanet && !canLandEarth && (
        <div
          style={{
            position: 'fixed',
            bottom: '30%',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'rgba(50, 0, 100, 0.95)',
            color: 'white',
            padding: '20px 40px',
            borderRadius: '12px',
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
            border: '3px solid #ff00ff',
            boxShadow: '0 0 30px rgba(255, 0, 255, 0.8)'
          }}
        >
          <div style={{ marginBottom: '15px', color: '#ff00ff', fontSize: '24px', fontWeight: 'bold' }}>
            ⛏️ {nearbyPlanet.name.toUpperCase()} - MINING ZONE
          </div>
          <div style={{ fontSize: '16px', marginBottom: '15px', color: '#ccc' }}>
            {PLANET_CONFIGS[nearbyPlanet.name.toLowerCase()]?.gemValue || 1} gems per rock
          </div>
          <button
            onClick={handlePlanetLand}
            style={{
              padding: '15px 40px',
              backgroundColor: '#ff00ff',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.2s'
            }}
          >
            LAND ON {nearbyPlanet.name.toUpperCase()}
          </button>
        </div>
      )}

      {/* Cyclos landing prompt */}
      {canLandCyclos && !canLandEarth && !nearbyPlanet && (
        <div
          style={{
            position: 'fixed',
            bottom: '30%',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'rgba(100, 0, 0, 0.95)',
            color: 'white',
            padding: '20px 40px',
            borderRadius: '12px',
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
            border: '3px solid #ff0000',
            boxShadow: '0 0 30px rgba(255, 0, 0, 0.8)'
          }}
        >
          <div style={{ marginBottom: '15px', color: '#ff0000', fontSize: '24px', fontWeight: 'bold' }}>
            ⚔️ CYCLOS - ENEMY PLANET
          </div>
          <div style={{ fontSize: '16px', marginBottom: '15px', color: '#ccc' }}>
            Wave-based combat arena
          </div>
          <button
            onClick={landOnCyclos}
            style={{
              padding: '15px 40px',
              backgroundColor: '#ff0000',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.2s'
            }}
          >
            ENTER CYCLOS
          </button>
        </div>
      )}

      {/* Jupiter landing prompt */}
      {canLandJupiter && !canLandEarth && !nearbyPlanet && !canLandCyclos && (
        <div
          style={{
            position: 'fixed',
            bottom: '30%',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: 'rgba(100, 75, 0, 0.95)',
            color: 'white',
            padding: '20px 40px',
            borderRadius: '12px',
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            textAlign: 'center',
            border: '3px solid #DAA520',
            boxShadow: '0 0 30px rgba(218, 165, 32, 0.8)'
          }}
        >
          <div style={{ marginBottom: '15px', color: '#DAA520', fontSize: '24px', fontWeight: 'bold' }}>
            ⛽ JUPITER - GAS HARVESTING
          </div>
          <div style={{ fontSize: '16px', marginBottom: '15px', color: '#ccc' }}>
            Click buttons to collect gas
          </div>
          <button
            onClick={landOnJupiter}
            style={{
              padding: '15px 40px',
              backgroundColor: '#DAA520',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.2s'
            }}
          >
            HARVEST GAS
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

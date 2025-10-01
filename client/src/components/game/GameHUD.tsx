import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";
import { useAudio } from "../../lib/stores/useAudio";
import { EARTH_POSITION } from "./Earth";
import { planets } from "./SolarSystem";
import { PLANET_CONFIGS } from "../../lib/planetConfig";

const LANDING_DISTANCE = 20;
const SUN_POSITION = new THREE.Vector3(0, 0, 0);

// Planet positions (calculated based on orbital radii from SolarSystem)
const PLANET_POSITIONS = {
  venus: new THREE.Vector3(70, 0, 0), // Will be updated by orbital motion
  mercury: new THREE.Vector3(40, 0, 0),
  mars: new THREE.Vector3(150, 0, 0),
  uranus: new THREE.Vector3(400, 0, 0),
  neptune: new THREE.Vector3(560, 0, 0)
};

export default function GameHUD() {
  const { gems, health, resetGame, spaceshipPosition, landOnEarth, landOnPlanet, pickaxeLevel } = useSpaceGame();
  const { toggleMute, isMuted } = useAudio();
  
  const distanceToEarth = spaceshipPosition.distanceTo(EARTH_POSITION);
  const distanceToSun = spaceshipPosition.distanceTo(SUN_POSITION);
  const canLandEarth = distanceToEarth < LANDING_DISTANCE;
  
  // Check which planet is nearby
  let nearbyPlanet: { name: string, distance: number } | null = null;
  
  // Calculate current planet positions based on orbital motion (approximate)
  const currentTime = Date.now() / 1000;
  planets.forEach((planet) => {
    if (planet.name === 'Earth') return;
    if (!PLANET_CONFIGS[planet.name.toLowerCase()]) return;
    
    const angle = currentTime * planet.speed;
    const planetPos = new THREE.Vector3(
      Math.cos(angle) * planet.orbitRadius,
      0,
      Math.sin(angle) * planet.orbitRadius
    );
    
    const distance = spaceshipPosition.distanceTo(planetPos);
    if (distance < LANDING_DISTANCE) {
      nearbyPlanet = { name: planet.name, distance };
    }
  });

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
      {nearbyPlanet && !canLandEarth && (() => {
        const planet = nearbyPlanet;
        return (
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
              ⛏️ {planet.name.toUpperCase()} - MINING ZONE
            </div>
            <div style={{ fontSize: '16px', marginBottom: '15px', color: '#ccc' }}>
              {PLANET_CONFIGS[planet.name.toLowerCase()]?.gemValue || 1} gems per rock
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
              LAND ON {planet.name.toUpperCase()}
            </button>
          </div>
        );
      })()}
      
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

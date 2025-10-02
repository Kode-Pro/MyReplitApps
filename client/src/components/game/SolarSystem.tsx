import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

// Planet configuration
const planets = [
  { name: 'Mercury', radius: 3, orbitRadius: 40, color: '#8C7853', speed: 0.04 },
  { name: 'Venus', radius: 6, orbitRadius: 70, color: '#FFC649', speed: 0.03 },
  { name: 'Earth', radius: 6.5, orbitRadius: 100, color: '#33aa55', speed: 0.02, hasLand: true },
  { name: 'Mars', radius: 4, orbitRadius: 150, color: '#CD5C5C', speed: 0.015 },
  { name: 'Jupiter', radius: 14, orbitRadius: 260, color: '#DAA520', speed: 0.008 },
  { name: 'Saturn', radius: 12, orbitRadius: 360, color: '#F4A460', speed: 0.006, hasRings: true },
  { name: 'Uranus', radius: 8, orbitRadius: 460, color: '#4FD0E0', speed: 0.004 },
  { name: 'Neptune', radius: 8, orbitRadius: 560, color: '#4166F5', speed: 0.003 },
  { name: 'Cyclos', radius: 16, orbitRadius: 680, color: '#ff0000', speed: 0.002, isEnemy: true }
];

const SUN_RADIUS = 20;
const LANDING_DISTANCE = 20;

export default function SolarSystem() {
  const sunRef = useRef<THREE.Mesh>(null);
  const planetRefs = useRef<(THREE.Group | null)[]>([]);
  const { spaceshipPosition, landOnEarth, takeDamage } = useSpaceGame();
  
  const sandTexture = useTexture("/textures/sand.jpg");

  useFrame((state) => {
    // Rotate sun
    if (sunRef.current) {
      sunRef.current.rotation.y += 0.005;
    }

    // Check collision with sun (instant kill)
    const distanceToSun = spaceshipPosition.length();
    if (distanceToSun < SUN_RADIUS + 5) {
      takeDamage(1000); // Instant kill
    }

    // Update planet positions (orbit around sun)
    planets.forEach((planet, i) => {
      if (planetRefs.current[i]) {
        const time = state.clock.elapsedTime;
        const angle = time * planet.speed;
        const x = Math.cos(angle) * planet.orbitRadius;
        const z = Math.sin(angle) * planet.orbitRadius;
        planetRefs.current[i]!.position.set(x, 0, z);
        
        // Rotate planet on its axis
        planetRefs.current[i]!.rotation.y += 0.01;

        // Check if player can land on Earth
        if (planet.name === 'Earth') {
          const planetPos = new THREE.Vector3(x, 0, z);
          const distance = spaceshipPosition.distanceTo(planetPos);
          // Landing logic is handled in the HUD
        }
      }
    });
  });

  return (
    <group>
      {/* Sun at origin */}
      <mesh ref={sunRef} position={[0, 0, 0]}>
        <sphereGeometry args={[SUN_RADIUS, 64, 64]} />
        <meshBasicMaterial 
          color="#FDB813"
        />
      </mesh>

      {/* Sun glow */}
      <mesh position={[0, 0, 0]} scale={1.3}>
        <sphereGeometry args={[SUN_RADIUS, 32, 32]} />
        <meshBasicMaterial 
          color="#FFA500" 
          transparent 
          opacity={0.3}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Sun light */}
      <pointLight position={[0, 0, 0]} intensity={4} distance={1000} color="#ffffff" />

      {/* Orbit rings - stationary at sun center */}
      {planets.map((planet) => (
        <mesh key={`orbit-${planet.name}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <ringGeometry args={[planet.orbitRadius - 0.5, planet.orbitRadius + 0.5, 128]} />
          <meshBasicMaterial 
            color="#444444" 
            transparent 
            opacity={0.2} 
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Planets */}
      {planets.map((planet, index) => (
        <group key={planet.name} ref={(el) => (planetRefs.current[index] = el)}>
          {/* Planet sphere */}
          <mesh>
            <sphereGeometry args={[planet.radius, 32, 32]} />
            {planet.isEnemy ? (
              <meshBasicMaterial color={planet.color} />
            ) : (
              <meshStandardMaterial 
                map={(planet.name === 'Mars' || planet.name === 'Mercury') ? sandTexture : undefined}
                color={planet.color}
                emissive={planet.color}
                emissiveIntensity={0.2}
                roughness={0.8}
                metalness={0.2}
              />
            )}
          </mesh>

          {/* Cyclos glow effect */}
          {planet.isEnemy && (
            <mesh scale={1.2}>
              <sphereGeometry args={[planet.radius, 32, 32]} />
              <meshBasicMaterial 
                color="#ff3333" 
                transparent 
                opacity={0.4}
                side={THREE.BackSide}
              />
            </mesh>
          )}

          {/* Earth land masses */}
          {planet.hasLand && (
            <>
              {/* North America-like */}
              <mesh position={[-planet.radius * 0.3, planet.radius * 0.5, planet.radius * 0.8]}>
                <sphereGeometry args={[planet.radius * 0.25, 16, 16]} />
                <meshStandardMaterial color="#33aa55" />
              </mesh>
              {/* Africa-like */}
              <mesh position={[planet.radius * 0.1, planet.radius * 0.3, planet.radius * 0.95]}>
                <sphereGeometry args={[planet.radius * 0.2, 16, 16]} />
                <meshStandardMaterial color="#aa8844" />
              </mesh>
              {/* Asia-like */}
              <mesh position={[planet.radius * 0.5, planet.radius * 0.5, planet.radius * 0.7]}>
                <sphereGeometry args={[planet.radius * 0.3, 16, 16]} />
                <meshStandardMaterial color="#558833" />
              </mesh>
            </>
          )}

          {/* Saturn's rings */}
          {planet.hasRings && (
            <mesh rotation={[Math.PI / 2.5, 0, 0]}>
              <ringGeometry args={[planet.radius * 1.5, planet.radius * 2.2, 64]} />
              <meshStandardMaterial 
                color="#D4A574" 
                side={THREE.DoubleSide}
                transparent
                opacity={0.8}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export { planets, SUN_RADIUS, LANDING_DISTANCE };

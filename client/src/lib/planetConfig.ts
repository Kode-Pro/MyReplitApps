import * as THREE from "three";

export interface PlanetRockConfig {
  planetName: 'venus' | 'mercury' | 'mars' | 'uranus' | 'neptune';
  color: string;
  gemValue: number;
  rockCount: number;
  displayName: string;
}

export const PLANET_CONFIGS: Record<string, PlanetRockConfig> = {
  venus: {
    planetName: 'venus',
    color: '#ff8800', // orange
    gemValue: 1,
    rockCount: 15,
    displayName: 'Venus'
  },
  mercury: {
    planetName: 'mercury',
    color: '#cc5500', // dark orange
    gemValue: 2,
    rockCount: 12,
    displayName: 'Mercury'
  },
  mars: {
    planetName: 'mars',
    color: '#ffbb88', // peach
    gemValue: 3,
    rockCount: 10,
    displayName: 'Mars'
  },
  uranus: {
    planetName: 'uranus',
    color: '#00ffff', // cyan
    gemValue: 4,
    rockCount: 8,
    displayName: 'Uranus'
  },
  neptune: {
    planetName: 'neptune',
    color: '#000080', // navy blue
    gemValue: 5,
    rockCount: 6,
    displayName: 'Neptune'
  }
};

// Generate rock positions for a planet surface
export const generatePlanetRocks = (planetName: string) => {
  const config = PLANET_CONFIGS[planetName];
  if (!config) return [];
  
  const rocks = [];
  for (let i = 0; i < config.rockCount; i++) {
    const angle = (i / config.rockCount) * Math.PI * 2;
    const radius = 3 + Math.random() * 5; // Spread rocks in a circle
    
    rocks.push({
      id: `${planetName}-rock-${i}`,
      position: new THREE.Vector3(
        Math.cos(angle) * radius + (Math.random() - 0.5) * 2,
        0.5 + Math.random() * 0.3,
        Math.sin(angle) * radius + (Math.random() - 0.5) * 2
      ),
      rotation: new THREE.Euler(
        Math.random() * Math.PI,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI
      ),
      color: config.color,
      gemValue: config.gemValue,
      mined: false
    });
  }
  
  return rocks;
};

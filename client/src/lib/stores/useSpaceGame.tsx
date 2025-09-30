import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

interface SpaceGameState {
  score: number;
  rocks: Array<{
    id: string;
    position: THREE.Vector3;
    rotation: THREE.Euler;
    collected: boolean;
  }>;
  spaceshipPosition: THREE.Vector3;
  spaceshipRotation: THREE.Euler;
  
  // Actions
  collectRock: (rockId: string) => void;
  updateSpaceshipPosition: (position: THREE.Vector3) => void;
  updateSpaceshipRotation: (rotation: THREE.Euler) => void;
  initializeRocks: () => void;
  resetGame: () => void;
}

// Pre-calculate rock positions to avoid Math.random() in render
const generateRockPositions = () => {
  const rocks = [];
  for (let i = 0; i < 50; i++) {
    rocks.push({
      id: `rock-${i}`,
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 200, // X: -100 to 100
        (Math.random() - 0.5) * 100, // Y: -50 to 50
        (Math.random() - 0.5) * 200  // Z: -100 to 100
      ),
      rotation: new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      ),
      collected: false
    });
  }
  return rocks;
};

export const useSpaceGame = create<SpaceGameState>()(
  subscribeWithSelector((set, get) => ({
    score: 0,
    rocks: [],
    spaceshipPosition: new THREE.Vector3(0, 0, 0),
    spaceshipRotation: new THREE.Euler(0, 0, 0),
    
    collectRock: (rockId: string) => {
      set((state) => ({
        rocks: state.rocks.map(rock => 
          rock.id === rockId ? { ...rock, collected: true } : rock
        ),
        score: state.score + 1
      }));
      console.log(`Rock ${rockId} collected! Score: ${get().score + 1}`);
    },
    
    updateSpaceshipPosition: (position: THREE.Vector3) => {
      set({ spaceshipPosition: position.clone() });
    },
    
    updateSpaceshipRotation: (rotation: THREE.Euler) => {
      set({ spaceshipRotation: rotation.clone() });
    },
    
    initializeRocks: () => {
      set({ rocks: generateRockPositions() });
      console.log("Rocks initialized:", get().rocks.length);
    },
    
    resetGame: () => {
      set({
        score: 0,
        rocks: generateRockPositions(),
        spaceshipPosition: new THREE.Vector3(0, 0, 0),
        spaceshipRotation: new THREE.Euler(0, 0, 0)
      });
      console.log("Game reset");
    }
  }))
);

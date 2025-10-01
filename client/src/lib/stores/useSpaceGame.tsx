import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";
import { generatePlanetRocks } from "../planetConfig";

interface Bullet {
  id: string;
  position: THREE.Vector3;
  direction: THREE.Vector3;
  active: boolean;
}

type GameState = 'menu' | 'playing' | 'gameOver' | 'onEarth' | 'onPlanet';
type PlanetName = 'venus' | 'mercury' | 'mars' | 'uranus' | 'neptune' | null;

interface MiningState {
  isActive: boolean;
  rockId: string | null;
  requiredTaps: number;
  currentTaps: number;
  planet: PlanetName;
  gemValue: number;
}

interface PlanetRock {
  id: string;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  color: string;
  gemValue: number;
  mined: boolean;
}

interface SpaceGameState {
  gameState: GameState;
  gems: number;
  currentPlanet: PlanetName;
  pickaxeLevel: number;
  spaceshipPosition: THREE.Vector3;
  spaceshipRotation: THREE.Euler;
  cameraRotation: number;
  health: number;
  enemyPosition: THREE.Vector3;
  bullets: Bullet[];
  onEarth: boolean;
  playerPosition: THREE.Vector3;
  miningState: MiningState;
  planetRocks: Record<string, PlanetRock[]>;
  
  // Actions
  setGameState: (state: GameState) => void;
  startGame: () => void;
  addGems: (amount: number) => void;
  updateSpaceshipPosition: (position: THREE.Vector3) => void;
  updateSpaceshipRotation: (rotation: THREE.Euler) => void;
  updateCameraRotation: (rotation: number) => void;
  updateEnemyPosition: (position: THREE.Vector3) => void;
  addBullet: (position: THREE.Vector3, direction: THREE.Vector3) => void;
  updateBullets: (bullets: Bullet[]) => void;
  resetGame: () => void;
  takeDamage: (amount: number) => void;
  landOnEarth: () => void;
  leaveEarth: () => void;
  landOnPlanet: (planet: PlanetName) => void;
  leavePlanet: () => void;
  updatePlayerPosition: (position: THREE.Vector3) => void;
  buyPickaxe: (cost: number) => boolean;
  startMining: (rockId: string, planet: PlanetName, gemValue: number) => void;
  tapMine: () => void;
  completeMining: () => void;
  cancelMining: () => void;
  getPlanetRocks: (planet: string) => PlanetRock[];
  markRockMined: (planet: string, rockId: string) => void;
}

export const useSpaceGame = create<SpaceGameState>()(
  subscribeWithSelector((set, get) => ({
    gameState: 'menu',
    gems: 0,
    currentPlanet: null,
    pickaxeLevel: 1,
    spaceshipPosition: new THREE.Vector3(0, -50, -50),
    spaceshipRotation: new THREE.Euler(0, 0, 0),
    cameraRotation: 0,
    health: 100,
    enemyPosition: new THREE.Vector3(30, 10, -30),
    bullets: [],
    onEarth: false,
    playerPosition: new THREE.Vector3(0, 0, 0),
    planetRocks: {},
    miningState: {
      isActive: false,
      rockId: null,
      requiredTaps: 0,
      currentTaps: 0,
      planet: null,
      gemValue: 0
    },
    
    setGameState: (state: GameState) => {
      set({ gameState: state });
    },
    
    startGame: () => {
      set({
        gameState: 'playing',
        gems: 0,
        currentPlanet: null,
        pickaxeLevel: 1,
        spaceshipPosition: new THREE.Vector3(0, -50, -50),
        spaceshipRotation: new THREE.Euler(0, 0, 0),
        health: 100,
        enemyPosition: new THREE.Vector3(30, 10, -30),
        bullets: [],
        planetRocks: {},
        onEarth: false
      });
      console.log("Game started!");
    },
    
    addGems: (amount: number) => {
      set((state) => ({ gems: state.gems + amount }));
      console.log(`+${amount} gems! Total: ${get().gems}`);
    },
    
    updateSpaceshipPosition: (position: THREE.Vector3) => {
      set({ spaceshipPosition: position.clone() });
    },
    
    updateSpaceshipRotation: (rotation: THREE.Euler) => {
      set({ spaceshipRotation: rotation.clone() });
    },
    
    updateCameraRotation: (rotation: number) => {
      set({ cameraRotation: rotation });
    },
    
    updateEnemyPosition: (position: THREE.Vector3) => {
      set({ enemyPosition: position.clone() });
    },
    
    addBullet: (position: THREE.Vector3, direction: THREE.Vector3) => {
      const bulletId = `bullet-${Date.now()}-${Math.random()}`;
      set((state) => ({
        bullets: [...state.bullets, {
          id: bulletId,
          position: position.clone(),
          direction: direction.clone().normalize(),
          active: true
        }]
      }));
    },
    
    updateBullets: (bullets: Bullet[]) => {
      set({ bullets });
    },
    
    takeDamage: (amount: number) => {
      const newHealth = Math.max(0, get().health - amount);
      set({ health: newHealth });
      console.log(`Took ${amount} damage! Health: ${newHealth}`);
      
      if (newHealth <= 0) {
        set({ gameState: 'gameOver' });
        console.log("Game Over!");
      }
    },
    
    resetGame: () => {
      set({
        gameState: 'playing',
        gems: 0,
        currentPlanet: null,
        pickaxeLevel: 1,
        spaceshipPosition: new THREE.Vector3(0, -50, -50),
        spaceshipRotation: new THREE.Euler(0, 0, 0),
        health: 100,
        enemyPosition: new THREE.Vector3(30, 10, -30),
        bullets: [],
        planetRocks: {},
        onEarth: false
      });
      console.log("Game reset");
    },
    
    landOnEarth: () => {
      set({ 
        gameState: 'onEarth',
        onEarth: true,
        currentPlanet: null,
        playerPosition: new THREE.Vector3(0, 0, 10)
      });
      console.log("Landed on Earth!");
    },
    
    leaveEarth: () => {
      set({ 
        gameState: 'playing',
        onEarth: false
      });
      console.log("Returning to space!");
    },
    
    landOnPlanet: (planet: PlanetName) => {
      set({ 
        gameState: 'onPlanet',
        currentPlanet: planet,
        playerPosition: new THREE.Vector3(0, 1, 5)
      });
      console.log(`Landed on ${planet}!`);
    },
    
    leavePlanet: () => {
      set({ 
        gameState: 'playing',
        currentPlanet: null
      });
      console.log("Returning to space!");
    },
    
    updatePlayerPosition: (position: THREE.Vector3) => {
      set({ playerPosition: position.clone() });
    },
    
    buyPickaxe: (cost: number) => {
      const { gems, pickaxeLevel } = get();
      if (gems >= cost) {
        set({
          gems: gems - cost,
          pickaxeLevel: pickaxeLevel + 1
        });
        console.log(`Bought pickaxe upgrade! New level: ${get().pickaxeLevel}`);
        return true;
      }
      console.log(`Not enough gems! Need ${cost}, have ${gems}`);
      return false;
    },
    
    startMining: (rockId: string, planet: PlanetName, gemValue: number) => {
      const { pickaxeLevel } = get();
      // Calculate required taps based on gem value and pickaxe level
      // Base taps = gemValue * 10, reduced by pickaxe level
      const baseTaps = gemValue * 10;
      const requiredTaps = Math.max(3, baseTaps - (pickaxeLevel - 1) * 2);
      
      set({
        miningState: {
          isActive: true,
          rockId,
          requiredTaps,
          currentTaps: 0,
          planet,
          gemValue
        }
      });
      console.log(`Started mining! Need ${requiredTaps} taps for ${gemValue} gems`);
    },
    
    tapMine: () => {
      const { miningState } = get();
      if (!miningState.isActive) return;
      
      const newTaps = miningState.currentTaps + 1;
      set({
        miningState: {
          ...miningState,
          currentTaps: newTaps
        }
      });
      
      if (newTaps >= miningState.requiredTaps) {
        get().completeMining();
      }
    },
    
    completeMining: () => {
      const { miningState } = get();
      if (!miningState.isActive || !miningState.planet || !miningState.rockId) return;
      
      // Mark the rock as mined
      get().markRockMined(miningState.planet, miningState.rockId);
      
      // Add gems
      get().addGems(miningState.gemValue);
      
      // Clear mining state
      set({
        miningState: {
          isActive: false,
          rockId: null,
          requiredTaps: 0,
          currentTaps: 0,
          planet: null,
          gemValue: 0
        }
      });
      console.log("Mining complete!");
    },
    
    cancelMining: () => {
      set({
        miningState: {
          isActive: false,
          rockId: null,
          requiredTaps: 0,
          currentTaps: 0,
          planet: null,
          gemValue: 0
        }
      });
      console.log("Mining cancelled");
    },
    
    getPlanetRocks: (planet: string) => {
      const { planetRocks } = get();
      
      // If rocks don't exist for this planet, generate them
      if (!planetRocks[planet]) {
        const newRocks = generatePlanetRocks(planet);
        set({
          planetRocks: {
            ...planetRocks,
            [planet]: newRocks
          }
        });
        return newRocks;
      }
      
      return planetRocks[planet];
    },
    
    markRockMined: (planet: string, rockId: string) => {
      const { planetRocks, miningState } = get();
      
      if (!planetRocks[planet]) return;
      
      const updatedRocks = planetRocks[planet].map(rock =>
        rock.id === rockId ? { ...rock, mined: true } : rock
      );
      
      set({
        planetRocks: {
          ...planetRocks,
          [planet]: updatedRocks
        }
      });
      
      console.log(`Rock ${rockId} mined on ${planet}`);
    }
  }))
);

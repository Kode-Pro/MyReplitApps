import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import * as THREE from "three";

interface Bullet {
  id: string;
  position: THREE.Vector3;
  direction: THREE.Vector3;
  active: boolean;
}

type GameState = 'menu' | 'playing' | 'gameOver' | 'onEarth';

interface SpaceGameState {
  gameState: GameState;
  score: number;
  rocks: Array<{
    id: string;
    position: THREE.Vector3;
    rotation: THREE.Euler;
    collected: boolean;
    type: 'gray' | 'red';
    points: number;
  }>;
  spaceshipPosition: THREE.Vector3;
  spaceshipRotation: THREE.Euler;
  health: number;
  enemyPosition: THREE.Vector3;
  bullets: Bullet[];
  onEarth: boolean;
  playerPosition: THREE.Vector3;
  inventory: {
    speedBoost: number;
    shield: number;
    rapidFire: number;
  };
  
  // Actions
  setGameState: (state: GameState) => void;
  startGame: () => void;
  collectRock: (rockId: string) => void;
  updateSpaceshipPosition: (position: THREE.Vector3) => void;
  updateSpaceshipRotation: (rotation: THREE.Euler) => void;
  updateEnemyPosition: (position: THREE.Vector3) => void;
  addBullet: (position: THREE.Vector3, direction: THREE.Vector3) => void;
  updateBullets: (bullets: Bullet[]) => void;
  initializeRocks: () => void;
  resetGame: () => void;
  takeDamage: (amount: number) => void;
  landOnEarth: () => void;
  leaveEarth: () => void;
  updatePlayerPosition: (position: THREE.Vector3) => void;
  buyItem: (item: 'speedBoost' | 'shield' | 'rapidFire', cost: number) => boolean;
}

// Pre-calculate rock positions to avoid Math.random() in render
const generateRockPositions = (): Array<{
  id: string;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  collected: boolean;
  type: 'gray' | 'red';
  points: number;
}> => {
  const rocks = [];
  for (let i = 0; i < 100; i++) {
    // 30% chance of red rock (worth 2 points), 70% gray rock (worth 1 point)
    const isRed = Math.random() < 0.3;
    
    rocks.push({
      id: `rock-${i}`,
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 1200, // X: -600 to 600
        (Math.random() - 0.5) * 300,  // Y: -150 to 150
        (Math.random() - 0.5) * 1200  // Z: -600 to 600
      ),
      rotation: new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      ),
      collected: false,
      type: (isRed ? 'red' : 'gray') as 'gray' | 'red',
      points: isRed ? 2 : 1
    });
  }
  return rocks;
};

export const useSpaceGame = create<SpaceGameState>()(
  subscribeWithSelector((set, get) => ({
    gameState: 'menu',
    score: 0,
    rocks: [],
    spaceshipPosition: new THREE.Vector3(0, -50, -50),
    spaceshipRotation: new THREE.Euler(0, 0, 0),
    health: 100,
    enemyPosition: new THREE.Vector3(30, 10, -30),
    bullets: [],
    onEarth: false,
    playerPosition: new THREE.Vector3(0, 0, 0),
    inventory: {
      speedBoost: 0,
      shield: 0,
      rapidFire: 0
    },
    
    setGameState: (state: GameState) => {
      set({ gameState: state });
    },
    
    startGame: () => {
      set({
        gameState: 'playing',
        score: 0,
        rocks: generateRockPositions(),
        spaceshipPosition: new THREE.Vector3(0, -50, -50),
        spaceshipRotation: new THREE.Euler(0, 0, 0),
        health: 100,
        enemyPosition: new THREE.Vector3(30, 10, -30),
        bullets: []
      });
      console.log("Game started!");
    },
    
    collectRock: (rockId: string) => {
      const rock = get().rocks.find(r => r.id === rockId);
      if (!rock) return;
      
      set((state) => ({
        rocks: state.rocks.map(r => 
          r.id === rockId ? { ...r, collected: true } : r
        ),
        score: state.score + rock.points
      }));
      console.log(`${rock.type} rock collected! +${rock.points} points. Score: ${get().score}`);
    },
    
    updateSpaceshipPosition: (position: THREE.Vector3) => {
      set({ spaceshipPosition: position.clone() });
    },
    
    updateSpaceshipRotation: (rotation: THREE.Euler) => {
      set({ spaceshipRotation: rotation.clone() });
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
    
    initializeRocks: () => {
      set({ rocks: generateRockPositions() });
      console.log("Rocks initialized:", get().rocks.length);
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
        score: 0,
        rocks: generateRockPositions(),
        spaceshipPosition: new THREE.Vector3(0, -50, -50),
        spaceshipRotation: new THREE.Euler(0, 0, 0),
        health: 100,
        enemyPosition: new THREE.Vector3(30, 10, -30),
        bullets: [],
        onEarth: false
      });
      console.log("Game reset");
    },
    
    landOnEarth: () => {
      set({ 
        gameState: 'onEarth',
        onEarth: true,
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
    
    updatePlayerPosition: (position: THREE.Vector3) => {
      set({ playerPosition: position.clone() });
    },
    
    buyItem: (item: 'speedBoost' | 'shield' | 'rapidFire', cost: number) => {
      const { score, inventory } = get();
      if (score >= cost) {
        set({
          score: score - cost,
          inventory: {
            ...inventory,
            [item]: inventory[item] + 1
          }
        });
        console.log(`Bought ${item} for ${cost} rocks. New inventory:`, get().inventory);
        return true;
      }
      console.log(`Not enough rocks! Need ${cost}, have ${score}`);
      return false;
    }
  }))
);

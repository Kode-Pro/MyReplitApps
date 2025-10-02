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

type GameState = 'menu' | 'playing' | 'gameOver' | 'onEarth' | 'onPlanet' | 'onCyclos' | 'onJupiter';
type PlanetName = 'venus' | 'mercury' | 'mars' | 'uranus' | 'neptune' | 'cyclos' | 'jupiter' | null;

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

interface CyclosEnemy {
  id: string;
  position: THREE.Vector3;
  health: number;
  isBoss: boolean;
  bossLevel?: number;
  maxHealth?: number;
}

interface GasButton {
  id: string;
  x: number;
  y: number;
}

interface SpaceGameState {
  gameState: GameState;
  gems: number;
  currentPlanet: PlanetName;
  pickaxeLevel: number;
  swordLevel: number;
  gas: number;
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
  cyclosWave: number;
  cyclosEnemies: CyclosEnemy[];
  gasButtons: GasButton[];
  shipColor: string;
  astronautColor: string;
  
  // Touch input state
  touchMovement: { forward: boolean; backward: boolean; left: boolean; right: boolean; up?: boolean; down?: boolean };
  touchRotation: { deltaX: number; deltaY: number };
  touchAttack: boolean;
  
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
  heal: (amount: number) => void;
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
  landOnCyclos: () => void;
  leaveCyclos: () => void;
  spawnCyclosWave: () => void;
  attackCyclosEnemy: (enemyId: string, damage: number) => void;
  removeDeadEnemies: () => void;
  landOnJupiter: () => void;
  leaveJupiter: () => void;
  spawnGasButton: () => void;
  clickGasButton: (buttonId: string) => void;
  buySword: (cost: number) => boolean;
  addGas: (amount: number) => void;
  setShipColor: (color: string) => void;
  setAstronautColor: (color: string) => void;
}

export const useSpaceGame = create<SpaceGameState>()(
  subscribeWithSelector((set, get) => ({
    gameState: 'menu',
    gems: 0,
    currentPlanet: null,
    pickaxeLevel: 1,
    swordLevel: 1,
    gas: 0,
    spaceshipPosition: new THREE.Vector3(0, -50, -50),
    spaceshipRotation: new THREE.Euler(0, 0, 0),
    cameraRotation: 0,
    health: 100,
    enemyPosition: new THREE.Vector3(30, 10, -30),
    bullets: [],
    onEarth: false,
    playerPosition: new THREE.Vector3(0, 0, 0),
    planetRocks: {},
    cyclosWave: 1,
    cyclosEnemies: [],
    gasButtons: [],
    shipColor: '#666666',
    astronautColor: '#ffffff',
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
        swordLevel: 1,
        gas: 0,
        spaceshipPosition: new THREE.Vector3(0, -50, -50),
        spaceshipRotation: new THREE.Euler(0, 0, 0),
        health: 100,
        enemyPosition: new THREE.Vector3(30, 10, -30),
        bullets: [],
        planetRocks: {},
        onEarth: false,
        cyclosWave: 1,
        cyclosEnemies: [],
        gasButtons: []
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
    
    heal: (amount: number) => {
      const newHealth = Math.min(100, get().health + amount);
      set({ health: newHealth });
    },
    
    resetGame: () => {
      set({
        gameState: 'playing',
        gems: 0,
        currentPlanet: null,
        pickaxeLevel: 1,
        swordLevel: 1,
        gas: 0,
        spaceshipPosition: new THREE.Vector3(0, -50, -50),
        spaceshipRotation: new THREE.Euler(0, 0, 0),
        health: 100,
        enemyPosition: new THREE.Vector3(30, 10, -30),
        bullets: [],
        planetRocks: {},
        onEarth: false,
        cyclosWave: 1,
        cyclosEnemies: [],
        gasButtons: []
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
    },
    
    landOnCyclos: () => {
      set({ gameState: 'onCyclos', currentPlanet: 'cyclos', playerPosition: new THREE.Vector3(0, 1, 0) });
      get().spawnCyclosWave();
      console.log("Landed on Cyclos!");
    },
    
    leaveCyclos: () => {
      set({ 
        gameState: 'playing', 
        currentPlanet: null, 
        cyclosEnemies: [],
        playerPosition: new THREE.Vector3(0, 0, 0)
      });
      console.log("Left Cyclos");
    },
    
    spawnCyclosWave: () => {
      const { cyclosWave, gems } = get();
      const isBossWave = cyclosWave % 5 === 0;
      const enemies: CyclosEnemy[] = [];
      
      if (isBossWave) {
        const bossLevel = Math.floor(cyclosWave / 5);
        const bossHealth = 50 + (bossLevel - 1) * 30;
        enemies.push({
          id: `boss-${Date.now()}`,
          position: new THREE.Vector3(0, 2, 10),
          health: bossHealth,
          maxHealth: bossHealth,
          isBoss: true,
          bossLevel
        });
        console.log(`Boss wave ${bossLevel}! Health: ${bossHealth}`);
      } else {
        const enemyCount = 3 + Math.floor(gems / 50);
        for (let i = 0; i < enemyCount; i++) {
          const angle = (i / enemyCount) * Math.PI * 2;
          const radius = 8 + Math.random() * 5;
          enemies.push({
            id: `enemy-${Date.now()}-${i}`,
            position: new THREE.Vector3(
              Math.cos(angle) * radius,
              1,
              Math.sin(angle) * radius
            ),
            health: 10,
            isBoss: false
          });
        }
        console.log(`Spawned ${enemyCount} enemies for wave ${cyclosWave}`);
      }
      
      set({ cyclosEnemies: enemies });
    },
    
    attackCyclosEnemy: (enemyId: string, damage: number) => {
      const { cyclosEnemies } = get();
      const updatedEnemies = cyclosEnemies.map(enemy => {
        if (enemy.id === enemyId) {
          const newHealth = enemy.health - damage;
          if (newHealth <= 0) {
            const gemReward = enemy.isBoss 
              ? 5 * (enemy.bossLevel || 1) + (enemy.bossLevel || 1) * 5 - 5
              : 3;
            get().addGems(gemReward);
            console.log(`Enemy defeated! +${gemReward} gems`);
          }
          return { ...enemy, health: Math.max(0, newHealth) };
        }
        return enemy;
      });
      set({ cyclosEnemies: updatedEnemies });
    },
    
    removeDeadEnemies: () => {
      const { cyclosEnemies, cyclosWave } = get();
      const aliveEnemies = cyclosEnemies.filter(e => e.health > 0);
      
      if (aliveEnemies.length === 0 && cyclosEnemies.length > 0) {
        const newWave = cyclosWave + 1;
        set({ cyclosWave: newWave });
        console.log(`Wave ${cyclosWave} complete! Starting wave ${newWave}`);
        setTimeout(() => get().spawnCyclosWave(), 2000);
      }
      
      set({ cyclosEnemies: aliveEnemies });
    },
    
    landOnJupiter: () => {
      set({ gameState: 'onJupiter', currentPlanet: 'jupiter', playerPosition: new THREE.Vector3(0, 1, 0), gasButtons: [] });
      console.log("Landed on Jupiter for gas harvesting!");
    },
    
    leaveJupiter: () => {
      set({ 
        gameState: 'playing', 
        currentPlanet: null, 
        gasButtons: [],
        playerPosition: new THREE.Vector3(0, 0, 0)
      });
      console.log("Left Jupiter");
    },
    
    spawnGasButton: () => {
      const button: GasButton = {
        id: `gas-${Date.now()}`,
        x: Math.random() * 60 + 20,
        y: Math.random() * 60 + 20
      };
      set(state => ({ gasButtons: [...state.gasButtons, button] }));
    },
    
    clickGasButton: (buttonId: string) => {
      const { gasButtons } = get();
      const newButtons = gasButtons.filter(b => b.id !== buttonId);
      set({ gasButtons: newButtons });
      get().addGas(1);
      console.log("+1 gas!");
    },
    
    buySword: (cost: number) => {
      const { gas, swordLevel } = get();
      if (gas >= cost) {
        set({ gas: gas - cost, swordLevel: swordLevel + 1 });
        console.log(`Sword upgraded to level ${swordLevel + 1}!`);
        return true;
      }
      console.log(`Not enough gas! Need ${cost}, have ${gas}`);
      return false;
    },
    
    addGas: (amount: number) => {
      set(state => ({ gas: state.gas + amount }));
    },
    
    setShipColor: (color: string) => {
      set({ shipColor: color });
    },
    
    setAstronautColor: (color: string) => {
      set({ astronautColor: color });
    }
  }))
);

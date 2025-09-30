import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import Spaceship from "./Spaceship.tsx";
import SpaceRock from "./SpaceRock.tsx";
import Starfield from "./Starfield.tsx";
import GameHUD from "./GameHUD.tsx";
import EnemyShip from "./EnemyShip.tsx";
import SolarSystem from "./SolarSystem.tsx";
import EarthScene from "./EarthScene.tsx";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

export default function SpaceGame() {
  const { gameState, rocks, spaceshipPosition } = useSpaceGame();
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  // Update camera to look at spaceship
  useFrame(() => {
    if (cameraRef.current && gameState === 'playing') {
      cameraRef.current.position.set(
        spaceshipPosition.x,
        spaceshipPosition.y + 8,
        spaceshipPosition.z + 15
      );
      cameraRef.current.lookAt(spaceshipPosition.x, spaceshipPosition.y, spaceshipPosition.z);
    }
  });

  // Show Earth scene when landed
  if (gameState === 'onEarth') {
    return <EarthScene />;
  }

  return (
    <>
      {/* Camera that follows the spaceship */}
      <PerspectiveCamera
        ref={cameraRef}
        makeDefault
        position={[0, 8, 15]}
        fov={75}
        near={0.1}
        far={2000}
      />
      
      {/* Always show starfield */}
      <Starfield />
      
      {/* Only render game objects when playing */}
      {gameState === 'playing' && (
        <>
          <Spaceship />
          <EnemyShip />
          <SolarSystem />
          
          {/* Render all rocks */}
          {rocks.map((rock) => (
            !rock.collected && (
              <SpaceRock
                key={rock.id}
                id={rock.id}
                position={rock.position}
                rotation={rock.rotation}
                type={rock.type}
                points={rock.points}
              />
            )
          ))}
          
          {/* HUD */}
          <GameHUD />
        </>
      )}
    </>
  );
}

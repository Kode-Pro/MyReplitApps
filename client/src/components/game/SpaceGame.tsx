import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import Spaceship from "./Spaceship.tsx";
import Starfield from "./Starfield.tsx";
import GameHUD from "./GameHUD.tsx";
import EnemyShip from "./EnemyShip.tsx";
import SolarSystem from "./SolarSystem.tsx";
import EarthScene from "./EarthScene.tsx";
import PlanetScene from "./PlanetScene.tsx";
import CyclosPlanetScene from "./CyclosPlanetScene.tsx";
import JupiterScene from "./JupiterScene.tsx";
import TouchControls from "./TouchControls.tsx";
import { useSpaceGame } from "../../lib/stores/useSpaceGame";

export default function SpaceGame() {
  const { gameState, spaceshipPosition, updateCameraRotation, heal } = useSpaceGame();
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const [cameraRotation, setCameraRotation] = useState({ horizontal: 0, vertical: 0 });
  const mouseDownRef = useRef(false);
  const healTimerRef = useRef(0);
  const [touchMovement, setTouchMovement] = useState({ forward: false, backward: false, left: false, right: false, up: false, down: false });

  // Mouse look controls
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 2) { // Right click
        mouseDownRef.current = true;
        e.preventDefault();
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        mouseDownRef.current = false;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (mouseDownRef.current) {
        setCameraRotation(prev => ({
          horizontal: prev.horizontal - e.movementX * 0.008,
          vertical: Math.max(-Math.PI / 3, Math.min(Math.PI / 3, prev.vertical - e.movementY * 0.008))
        }));
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  // Update camera rotation in store when it changes
  useEffect(() => {
    updateCameraRotation(cameraRotation.horizontal);
  }, [cameraRotation.horizontal, updateCameraRotation]);

  // Handle touch rotation
  const handleTouchRotate = (deltaX: number, deltaY: number) => {
    setCameraRotation(prev => ({
      horizontal: prev.horizontal - deltaX,
      vertical: Math.max(-Math.PI / 3, Math.min(Math.PI / 3, prev.vertical - deltaY))
    }));
  };

  // Handle touch movement
  const handleTouchMove = (direction: { forward: boolean; backward: boolean; left: boolean; right: boolean; up?: boolean; down?: boolean }) => {
    setTouchMovement({
      forward: direction.forward,
      backward: direction.backward,
      left: direction.left,
      right: direction.right,
      up: direction.up || false,
      down: direction.down || false,
    });
  };

  // Update camera to follow spaceship with rotation and health regeneration
  useFrame((state, delta) => {
    if (cameraRef.current && gameState === 'playing') {
      const distance = 15;
      const height = 8;
      
      // Calculate camera position based on rotation
      const offsetX = Math.sin(cameraRotation.horizontal) * distance;
      const offsetZ = Math.cos(cameraRotation.horizontal) * distance;
      const offsetY = height + Math.sin(cameraRotation.vertical) * 5;
      
      cameraRef.current.position.set(
        spaceshipPosition.x + offsetX,
        spaceshipPosition.y + offsetY,
        spaceshipPosition.z + offsetZ
      );
      cameraRef.current.lookAt(spaceshipPosition.x, spaceshipPosition.y, spaceshipPosition.z);
    }

    // Health regeneration: 1 HP every 1 second
    healTimerRef.current += delta;
    if (healTimerRef.current >= 1.0) {
      heal(1);
      healTimerRef.current = 0;
    }
  });

  // Show Earth scene when landed
  if (gameState === 'onEarth') {
    return <EarthScene />;
  }

  // Show planet scene when on a planet
  if (gameState === 'onPlanet') {
    return <PlanetScene />;
  }

  // Show Cyclos planet scene for combat
  if (gameState === 'onCyclos') {
    return <CyclosPlanetScene />;
  }

  // Show Jupiter scene for gas harvesting
  if (gameState === 'onJupiter') {
    return <JupiterScene />;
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
          <Spaceship touchMovement={touchMovement} />
          <EnemyShip />
          <SolarSystem />
          
          {/* HUD */}
          <GameHUD />
          
          {/* Touch Controls for iPad/Mobile */}
          <TouchControls 
            onMove={handleTouchMove}
            onRotate={handleTouchRotate}
            showUpDown={true}
          />
        </>
      )}
    </>
  );
}

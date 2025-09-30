# Space Rock Collector Game

## Overview

A 3D space exploration game built with React Three Fiber where players pilot a spaceship to collect space rocks, avoid enemy ships, and manage resources. The game features multiple phases including space exploration, Earth landing sequences, and a shop system for purchasing upgrades.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **React 18** with TypeScript for UI components and game logic
- **React Three Fiber** for 3D rendering and WebGL integration
- **Three.js** as the underlying 3D graphics engine
- **Radix UI** for accessible UI components
- **Tailwind CSS** for styling with custom theme variables
- **Zustand** for state management across game systems

**3D Rendering Approach:**
- Canvas-based rendering using React Three Fiber's declarative API
- Custom shaders supported via vite-plugin-glsl
- Post-processing effects through @react-three/postprocessing
- Helper utilities from @react-three/drei for cameras, controls, and common 3D patterns

**State Management Pattern:**
- Separate Zustand stores for different game concerns:
  - `useSpaceGame`: Core game state (score, health, positions, inventory)
  - `useAudio`: Audio state and control functions
  - `useGame`: Generic game phase management
- subscribeWithSelector middleware for fine-grained reactivity
- THREE.js Vector3 and Euler objects stored directly in state for performance

**Game Architecture:**
- Scene-based approach with separate components for space and Earth environments
- Component hierarchy: SpaceGame → (Spaceship, Enemies, Rocks, Starfield, Earth) OR EarthScene → (AstronautPlayer, Vendor)
- Keyboard controls via @react-three/drei's KeyboardControls for spaceship and WASD for astronaut
- Frame-based updates using useFrame hook for physics and rendering
- Game state transitions: menu → playing → (onEarth ↔ playing) → gameOver

**Earth Landing System:**
- Visible Earth planet in space at position (0, -50, -100) with atmospheric effects
- Landing detection triggers at 15 units distance from Earth center
- UI prompt appears when in range with "LAND ON EARTH" button
- Landing transitions to EarthScene with ground-based astronaut controls
- Player astronaut (white suit) with WASD movement bounded to landing platform
- NPC vendor astronaut (orange suit) positioned at (-3, 1, 5) on Earth surface
- Proximity-based shop activation: within 3 units shows prompt, press 'E' to open
- Shop UI allows purchasing upgrades with collected rocks as currency:
  - Speed Boost: 10 rocks
  - Shield: 15 rocks
  - Rapid Fire: 20 rocks
- Inventory system tracks purchased items (speedBoost, shield, rapidFire counts)
- "Return to Space" button in shop UI transitions back to playing state

### Backend Architecture

**Server Framework:**
- **Express.js** with TypeScript for REST API
- ESM module system throughout the codebase
- Development mode with tsx for TypeScript execution
- Production build using esbuild for server bundling

**Development Setup:**
- Vite dev server integrated as Express middleware in development
- Custom error overlay via @replit/vite-plugin-runtime-error-modal
- Request/response logging middleware with duration tracking
- Separate client and server build outputs

**Storage Layer:**
- Abstract IStorage interface for data persistence
- MemStorage implementation for in-memory development/testing
- Schema-first approach using Drizzle ORM type inference
- Ready for database integration (PostgreSQL via Neon serverless configured but using memory storage currently)

**API Design:**
- Routes prefixed with `/api` convention
- Storage abstraction allows swapping implementations without route changes
- Centralized error handling middleware
- Type-safe request/response via shared schema types

### Data Storage

**Schema Definition:**
- Drizzle ORM with PostgreSQL dialect configured
- Schema located in `shared/schema.ts` for client-server sharing
- Zod integration via drizzle-zod for runtime validation
- Type inference using Drizzle's `$inferSelect` and Zod's `z.infer`

**Current Implementation:**
- Users table with id, username (unique), and password fields
- In-memory storage (MemStorage) used for development
- Database migrations configured in `./migrations` directory
- Connection string via DATABASE_URL environment variable

**Data Flow:**
- Shared types between client and server via TypeScript path aliases
- Client uses @tanstack/react-query for data fetching (configured but minimal usage)
- API requests go through centralized apiRequest utility with credential support
- Error handling with automatic 401 detection

### External Dependencies

**Database:**
- Neon Serverless PostgreSQL (@neondatabase/serverless)
- Drizzle ORM for schema management and queries
- Connection pooling handled by Neon's serverless driver

**UI Component Library:**
- Radix UI primitives for accessibility and unstyled components
- Custom styled variants using class-variance-authority
- Tailwind CSS for utility-first styling with CSS variables for theming

**3D Graphics:**
- Three.js core library
- React Three Fiber for React integration
- @react-three/drei for helpful abstractions (cameras, controls, loaders)
- @react-three/postprocessing for visual effects

**Build Tools:**
- Vite for frontend bundling with React plugin
- esbuild for server-side bundling
- TypeScript compiler for type checking (noEmit mode)
- PostCSS with Tailwind for CSS processing

**Development Tools:**
- tsx for running TypeScript in development
- Replit-specific error overlay plugin
- Hot module replacement via Vite in development
# WORLD RISE

A multiplayer-inspired persistent world development game built with Phaser 3, TypeScript, and Vite.

## Overview

WORLD RISE is a browser-based game where players build a nation together. Choose your country, explore the beautiful hand-painted world, gather resources, contribute to construction projects, and compete for glory in global rankings.

### Features

- **Exploration**: Navigate a beautiful 2D world with diverse biomes
- **Resource Gathering**: Collect various resources to contribute to nation building
- **Leveling System**: Advance your skills to unlock new resources and opportunities
- **Construction**: Contribute resources to major building projects that transform the landscape
- **Simulated Players**: Interact with AI-controlled players who explore and work alongside you
- **Quests**: Complete daily challenges to earn rewards and experience
- **Persistent Progress**: Your progress is saved locally and survives browser refresh
- **Rankings**: Compete individually and as a nation against others

## Getting Started

### Prerequisites

- Node.js 16+ installed
- npm or yarn package manager

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The game will be available at `http://localhost:3000`

### Production Build

Build for production:

```bash
npm run build
```

The optimized build will be in the `dist` directory.

## Game Mechanics

### Starting Out

1. Create a character with a unique name
2. Select Ukraine as your country
3. Enter the beautiful Ukrainian countryside
4. Begin gathering resources from the land

### Resources

The world contains 10 types of resources, each with different rarity levels:

- **Common**: Branches, Berries, Stone, Grain
- **Uncommon**: Wood, Clay, Mushrooms, Herbs
- **Rare**: Iron Ore
- **Epic**: Rare Crystals

Each resource requires a certain level to gather and respawns after collection.

### Leveling

Gain experience by:
- Gathering resources
- Delivering resources to the hub
- Completing construction projects
- Finishing daily quests

Level up to increase inventory capacity and unlock new resources.

### Country Development

Three major construction projects are available:

1. **Wooden Bridge**: Connects the village across the river (100 wood, 50 stone)
2. **Village Workshop**: Craft and develop new tools (150 wood, 100 stone, 30 iron ore)
3. **Agricultural Farm**: Increase food production (80 wood, 50 clay, 100 grain)

Contribute resources to these projects to watch the village transform before your eyes.

### Quests

Complete daily quests for experience and rewards:
- Gather specific resources
- Deliver to the community
- Contribute to construction
- Level up your character

### Interaction

- **Click on Resources**: Begin gathering
- **Press E**: Interact with the development hub
- **Press Space**: Deliver resources when near the hub
- **WASD/Arrow Keys**: Move your character
- **Shift**: Sprint (uses same speed as normal movement in demo)

## Project Structure

```
src/
├── main.ts                 # Game entry point
├── index.html             # HTML template
├── styles/
│   └── main.css          # Game UI styles
├── game/
│   └── GameConfig.ts     # Game configuration and constants
├── scenes/
│   ├── BootScene.ts      # Loading and initialization
│   ├── MainMenuScene.ts  # Main menu
│   ├── CharacterCreationScene.ts  # Character creation
│   ├── SettingsScene.ts  # Settings
│   └── WorldScene.ts     # Main gameplay
├── entities/
│   ├── Player.ts         # Player character
│   ├── ResourceNode.ts   # Resource spawns
│   ├── NPCPlayer.ts      # Simulated players
│   └── Building.ts       # Construction projects
├── systems/
│   └── WorldGenerationSystem.ts  # World generation
├── data/
│   ├── resources.ts      # Resource definitions
│   ├── buildings.ts      # Building definitions
│   ├── countries.ts      # Country definitions
│   └── quests.ts         # Quest definitions
└── persistence/
    └── SaveManager.ts    # Local storage management
```

## Save Data

Game progress is saved to browser localStorage. This includes:

- Character name and level
- Experience points
- Inventory contents
- Current position
- Construction progress
- Completed quests
- Country statistics

### Reset Progress

To reset your game progress:

1. Go to the main menu
2. Click "Settings"
3. Click "Reset Progress"
4. Confirm the action

## Technical Details

### Technology Stack

- **Game Engine**: Phaser 3.55.2
- **Language**: TypeScript
- **Build Tool**: Vite
- **Physics**: Arcade physics
- **Rendering**: WebGL with Canvas fallback
- **Storage**: Browser localStorage

### Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers with Phaser support

### Performance

- Targeted 60 FPS on average hardware
- Efficient sprite rendering with groups
- Object pooling for resources and particles
- Chunk-based world management
- Optimized collision detection

## Known Limitations

- Single country playable (Ukraine)
- NPC players are simulated, not real multiplayer
- Limited map size (2400x2400 units)
- No audio implementation
- No advanced graphics effects
- Mobile support is basic (no touch controls for gathering)

## Future Enhancements

- Real multiplayer with backend
- More countries to explore
- Advanced crafting system
- Trading between players
- Guilds and cooperative play
- Mobile-optimized UI
- Special events and seasonal content
- PvP combat
- Housing and customization
- 3D perspective (optional)

## Credits

Built as a comprehensive game development demonstration using modern web technologies.

## License

This is a demonstration project. Feel free to explore, modify, and learn from the code.

## Support

For issues or questions about the code structure, refer to the inline comments and the modular organization of the project.

---

**WORLD RISE** — Building the future, one resource at a time.

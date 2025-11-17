# 🎮 SCRAMBONI - The Ultimate Word Unscrambling Game

A retro 80's-style word puzzle game built with Electron, featuring authentic CRT effects, nostalgic beep-boop sounds, and addictive gameplay!

## 🕹️ Game Overview

**SCRAMBONI** is a fast-paced word unscrambling game where players race against time to unscramble words by dragging and dropping letter tiles. Progress through increasingly difficult levels, build combo multipliers, and compete for high scores!

## ✨ Features

### 🎯 Core Gameplay
- **4 Difficulty Levels**: Easy, Normal, Hard, and Insane
- **Progressive Difficulty**: Words get longer and time limits tighter as you advance
- **Combo System**: Build multipliers with consecutive correct answers (up to 4x!)
- **Smart Scoring**: Base points + time bonus × level multiplier × combo multiplier
- **Level Progression**: Reach score thresholds to unlock new levels

### 🎨 80's Retro Aesthetic
- **CRT Screen Effects**: Authentic scanlines and phosphor glow
- **Retro Fonts**: Press Start 2P pixel font
- **Color Schemes**: Toggle between Green, Amber, and Cyan phosphor displays
- **ASCII Art**: Decorative borders and retro UI elements
- **Animations**: Screen flashes, confetti, tile swaps with vintage style

### 🎵 Audio
- **8-bit Sound Effects**: Generated using Web Audio API
  - Boot sequence beeps
  - Menu navigation clicks
  - Tile swap sounds
  - Success fanfare
  - Failure wah-wah
  - Warning ticks when time is low
  - Level up celebration
- **Toggle Sound**: On/off control for quiet play

### 🎮 Game Mechanics
- **Drag & Drop**: Intuitive click-and-drag tile swapping
- **Rescramble**: Stuck? Rescramble the word (with animation!)
- **Hint System**: 3 hints per level - reveals one correct letter position
- **Power-ups** (earned by completing levels):
  - Freeze Time: Pause timer for 5 seconds
  - Double Points: Next round worth 2x
  - Hint Refills: Get 3 new hints each level

### 📊 Stats & Persistence
- **High Scores**: Local leaderboard (top 10)
- **Player Stats**:
  - Total words played/solved
  - Accuracy percentage
  - Current & longest streak
  - All-time high score
- **Auto-Save**: Progress and settings saved to LocalStorage

## 🎲 Difficulty Breakdown

| Difficulty | Word Length | Time Formula | Description |
|-----------|-------------|--------------|-------------|
| **EASY** | 4-5 letters | 6 sec/letter | Rookie Scrambler |
| **NORMAL** | 5-7 letters | 5 sec/letter | Word Warrior |
| **HARD** | 7-9 letters | 4 sec/letter | Puzzle Master |
| **INSANE** | 9-12 letters | 3 sec/letter | Unscramble Deity |

## 🎯 Scoring System

```
Base Score = Word Length × 10
Time Bonus = Seconds Remaining × 5
Level Multiplier = 1 + (Level - 1) × 0.5
Combo Multiplier = 1-4x (based on consecutive solves)

Final Score = (Base + Time Bonus) × Level Mult × Combo Mult × Double Power-up (if active)
```

### Level Progression
- **5 rounds per level**
- **Threshold**: Level × 200 points
  - Level 1: Need 200 pts
  - Level 2: Need 400 pts
  - Level 3: Need 600 pts
  - etc.

## 🎮 How to Play

1. **Start the Game**: Press any key on title screen
2. **Select Difficulty**: Click your preferred challenge level
3. **Read Level Info**: View current level stats and requirements
4. **Unscramble Words**:
   - Click and drag letter tiles to swap positions
   - Arrange letters to form the correct word
   - Beat the timer!
5. **Use Power-ups** (if available):
   - **Rescramble**: Shuffle letters again
   - **Hint**: Reveal one correct letter
6. **Progress**:
   - Solve words to earn points
   - Build combos for multipliers
   - Reach threshold to level up
7. **Repeat**: Keep going for high scores!

## ⌨️ Controls

### Keyboard
- **Any Key**: Start game (title screen)
- **Enter**: Continue (level info screen)
- **ESC**: Pause menu (during game)

### Mouse
- **Click & Drag**: Swap letter tiles
- **Click Buttons**: Rescramble, Hint, Menu navigation

## 🎨 Settings

Located in bottom-right corner:
- **♪ Button**: Toggle sound on/off
- **CRT Button**: Toggle scanline effects
- **Color Button**: Cycle between Green/Amber/Cyan themes

## 🏆 Tips for High Scores

1. **Speed is Rewarded**: More time remaining = more bonus points
2. **Build Combos**: Consecutive solves multiply your score
3. **Save Hints**: Use sparingly for maximum point potential
4. **Level Multipliers**: Higher levels = exponentially higher scores
5. **Double Points Power-up**: Save for difficult words
6. **Learn Patterns**: Common letter combinations appear often

## 🛠️ Technical Details

### Built With
- **Electron**: Cross-platform desktop framework
- **TypeScript**: Type-safe code
- **Vite**: Lightning-fast builds
- **Web Audio API**: Retro sound synthesis
- **LocalStorage**: Client-side persistence
- **CSS Animations**: Smooth, performant effects

### Architecture
- **State Management**: Centralized GameStateManager
- **Word Engine**: Smart scrambling and validation
- **Audio Engine**: Programmable 8-bit sounds
- **UI Renderer**: Reactive rendering system

### Word Database
- **600+ words** across 4 difficulty levels
- **Curated lists** for appropriate challenge
- **No repeats** within a session

## 🚀 Running the Game

```bash
# Development
npm start

# Build for production
npm run package

# Create installers
npm run make
```

## 🎮 Game Screens

1. **Boot Screen**: Retro loading sequence
2. **Title Screen**: Animated logo with pulse effect
3. **Difficulty Select**: Choose your challenge
4. **Level Info**: View stats before starting
5. **Game Screen**: Main gameplay with HUD
6. **Result Screen**: Success/failure with animations
7. **Level Complete**: Celebration and power-up rewards

## 🔧 Customization

All game parameters are easily adjustable in:
- `src/renderer/game/words.json`: Word lists and time settings
- `src/renderer/game/GameState.ts`: Game constants and initial state
- `src/renderer/game/WordEngine.ts`: Scoring and difficulty formulas
- `src/renderer/game.css`: Visual styling and animations

## 🎉 Easter Eggs

Try these for fun:
- Toggle CRT effect on/off to compare retro vs modern look
- Cycle through all three color schemes
- Watch the confetti animation on success
- Listen for different beep patterns

## 📝 Future Enhancements (Ideas)

- Daily challenge mode
- Multiplayer race mode
- Timed challenge mode (solve X words in Y minutes)
- Word definitions popup
- Achievement system
- Custom word lists
- Online leaderboards
- Keyboard-only controls (arrow keys + space)

## 📜 License

ISC

---

**Enjoy playing SCRAMBONI!** 🎮✨

*Built with love and nostalgia for the golden age of computing.*

# 🚀 SCRAMBONI - Quick Start Guide

## Running the Game

```bash
npm start
```

That's it! The game will open in a new window.

## First Time Playing?

1. **Boot Screen** - Watch the retro loading animation (2 seconds)
2. **Title Screen** - Press ANY KEY to start
3. **Pick Difficulty**:
   - **EASY** - Short words (4-5 letters), plenty of time
   - **NORMAL** - Medium words (5-7 letters), moderate time
   - **HARD** - Long words (7-9 letters), tight timing
   - **INSANE** - Very long words (9-12 letters), expert level
4. **Read Level Info** - Shows your current stats
5. **Press ENTER** - Start playing!

## How to Play

### Goal
Unscramble the word before time runs out!

### Controls
- **Mouse**: Click and drag letter tiles to swap them
- **Rescramble Button**: Shuffle the letters again
- **Hint Button**: Reveals one correct letter position (3 per level)
- **Menu Button**: Return to main menu

### Scoring
- Longer words = more points
- Faster solve = time bonus
- Higher level = level multiplier
- Consecutive wins = combo multiplier (up to 4x!)

### Progression
- Solve 5 rounds per level
- Reach score threshold to advance
- Earn power-ups when leveling up
- Keep building your high score!

## Settings (Bottom Right)

- **♪** - Toggle sound on/off
- **CRT** - Toggle scanline effects
- **G/A/C** - Cycle color schemes (Green/Amber/Cyan)

## Tips

1. **Look for common patterns** - ING, ED, ER, etc.
2. **Start with vowels** - Find where A, E, I, O, U go
3. **Use hints wisely** - Save them for longer words
4. **Build combos** - Consecutive wins multiply your score
5. **Watch the timer** - Red warning at 5 seconds!

## Difficulty Recommendations

- **New to word games?** → Start with EASY
- **Casual player?** → Try NORMAL
- **Word puzzle veteran?** → Go for HARD
- **Speedrunner/completionist?** → Challenge yourself with INSANE

## Game Modes

**Current**: Single player progression
**Score Attack**: Beat your high score
**Endurance**: See how many levels you can reach

## Development

```bash
npm start           # Run in dev mode
npm run package     # Build executable
npm run make        # Create installer
```

## File Structure

```
src/renderer/game/
├── GameController.ts    # Main game logic
├── GameState.ts         # State management
├── WordEngine.ts        # Word scrambling/scoring
├── AudioEngine.ts       # Retro sounds
├── UIRenderer.ts        # Screen rendering
└── words.json          # 600+ words
```

## Troubleshooting

**No sound?**
- Click the ♪ button to enable audio
- Check system volume

**Game too fast/slow?**
- Difficulty affects time limits
- Try a different difficulty level

**Want different words?**
- Edit `src/renderer/game/words.json`
- Add your own word lists

**Adjust scoring?**
- Modify formulas in `WordEngine.ts`
- Change thresholds in `GameState.ts`

## Fun Challenges

- 🎯 **Perfect Round**: Solve all 5 words with no hints
- ⚡ **Speed Demon**: Solve with 10+ seconds remaining
- 🔥 **Combo King**: Reach 4x multiplier
- 🏆 **Level Master**: Reach level 10
- 💯 **High Scorer**: Break 10,000 points

## Customization Ideas

Want to modify the game? Edit these files:

- **Word Lists**: `words.json` - Add/remove/categorize words
- **Colors**: `game.css` - Change color schemes
- **Sounds**: `AudioEngine.ts` - Adjust frequencies and durations
- **Difficulty**: `words.json` - Modify `timePerLetter` values
- **Scoring**: `WordEngine.ts` - Change point formulas
- **Levels**: `GameState.ts` - Adjust `roundsPerLevel`

## Next Steps

After you've played a few rounds:

1. Read `GAME_README.md` for full details
2. Check `GAME_FEATURES.md` for complete feature list
3. Explore the codebase to customize

---

**Have fun playing SCRAMBONI!** 🎮

*Press ANY KEY to start your retro word-unscrambling adventure!*

# Troubleshooting SCRAMBONI

## Blank Screen / 404 Error

If you're seeing a blank screen with a 404 error in the console:

### Quick Fixes:

1. **Reload the Electron window**: Press `Cmd+R` (Mac) or `Ctrl+R` (Windows/Linux)

2. **Restart the dev server**:
   - In the terminal where `npm start` is running, type `rs` and press Enter
   - Or stop the process (Ctrl+C) and run `npm start` again

3. **Clear cache and restart**:
   ```bash
   rm -rf .vite node_modules/.vite
   npm start
   ```

### Check Console Errors:

Open DevTools (should open automatically) and check for:
- **Import errors**: Look for messages about failed module imports
- **JSON loading errors**: Check if `words.json` is loading correctly
- **404 errors**: Note which file path is failing

### Common Issues:

**404 on `game.css`**:
- The CSS should be imported in `index.ts`, not linked in HTML
- Fixed: Removed `<link>` tag from index.html

**JSON import not working**:
- Ensure `tsconfig.json` has `"resolveJsonModule": true`
- Vite should handle JSON imports automatically

**Module not found errors**:
- Check that all game files exist in `src/renderer/game/`
- Required files:
  - GameState.ts
  - GameController.ts
  - WordEngine.ts
  - AudioEngine.ts
  - UIRenderer.ts
  - words.json

### Verify Files Exist:

```bash
ls -la src/renderer/game/
```

Should show:
- AudioEngine.ts
- GameController.ts
- GameState.ts
- UIRenderer.ts
- WordEngine.ts
- words.json

### Check Browser Console:

Look for the message: `"SCRAMBONI v1.0 - Initializing..."`

If you see this, the app is loading. If not, there's a module import issue.

### Manual Test:

Try this minimal test in `src/renderer/index.ts`:

```typescript
console.log('App starting...');
const root = document.getElementById('game-root');
if (root) {
  root.innerHTML = '<h1 style="color: lime; font-family: monospace;">SCRAMBONI LOADED!</h1>';
  console.log('Game root found and updated');
} else {
  console.error('Game root NOT found!');
}
```

If this shows the text, the issue is in the game initialization.

### Restart from Scratch:

```bash
# Kill all processes
# Ctrl+C in terminal

# Clean everything
rm -rf node_modules package-lock.json .vite

# Reinstall
npm install

# Start fresh
npm start
```

## Other Issues

### No Sound:
- Click the ♪ button in bottom-right to enable
- Check system volume
- Web Audio API requires user interaction first

### Tiles Won't Drag:
- Ensure you're clicking and holding
- Try refreshing the window

### Timer Not Starting:
- Check browser console for errors
- Verify GameController is initializing

### Performance Issues:
- Try disabling CRT effect (toggle button)
- Close other browser tabs
- Check CPU usage

## Getting Help:

If issues persist, provide:
1. Exact error message from console
2. Which file is showing 404
3. Output of: `ls -la src/renderer/game/`
4. Contents of browser console

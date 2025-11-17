# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Running the Application
```bash
npm start                 # Start in development mode with hot reload and DevTools
```

### Building and Packaging
```bash
npm run package          # Package the application (creates executable)
npm run make             # Create distributables (installers for your platform)
npm run lint             # Run ESLint on TypeScript files
```

## Project Architecture

### Electron Forge with Vite
This project uses Electron Forge with Vite plugin for fast development and building. The build configuration is split across multiple Vite config files:
- `vite.main.config.ts` - Main process build configuration
- `vite.preload.config.ts` - Preload script build configuration
- `vite.renderer.config.ts` - Renderer process build configuration
- `vite.base.config.ts` - Shared base configuration

### Process Architecture
Electron's multi-process architecture is strictly enforced with security best practices:

**Main Process** (`src/main/`):
- Entry point: `src/main/index.ts`
- Runs in Node.js environment with full system access
- Creates and manages BrowserWindows
- Handles IPC communication via `ipcMain`
- Contains service layer (`src/main/services/`)

**Renderer Process** (`src/renderer/`):
- Runs in sandboxed browser environment
- NO direct Node.js or Electron API access
- Communicates with main process via `window.api` exposed by preload script

**Preload Script** (`src/preload/index.ts`):
- Bridges main and renderer processes securely
- Uses `contextBridge` to expose safe APIs to renderer
- Only place where both Electron and DOM APIs are available

**Shared** (`src/shared/types.ts`):
- Type definitions shared between processes
- Keep all shared interfaces here

### Security Configuration
This project follows Electron security best practices (configured in `src/main/index.ts:22-26`):
- `contextIsolation: true` - Prevents renderer from accessing Electron internals
- `nodeIntegration: false` - Disables Node.js in renderer
- `sandbox: true` - Enables OS-level sandboxing
- All renderer↔main communication goes through preload script's `contextBridge`

### AI Service Integration
The project includes a centralized AI service (`src/main/services/ai-service.ts`) that provides:
- **Anthropic SDK**: Claude API integration (default model: claude-3-5-sonnet-20241022)
- **Ollama**: Local LLM integration (default host: http://localhost:11434)
- **Axios**: HTTP request utility

The AIService is a singleton exported as `aiService`. Initialize services before use:
```typescript
aiService.initAnthropic({ apiKey: 'sk-ant-...' });
aiService.initOllama({ baseUrl: 'http://localhost:11434' }); // optional config
```

### TypeScript Path Aliases
Configured in `tsconfig.json:16-21`:
- `@main/*` → `src/main/*`
- `@renderer/*` → `src/renderer/*`
- `@preload/*` → `src/preload/*`
- `@shared/*` → `src/shared/*`

## Adding New IPC Handlers

When adding IPC communication between processes:

1. **Main Process** (`src/main/index.ts`): Add handler in `registerIpcHandlers()`
   ```typescript
   ipcMain.handle('channel:name', async (event, args) => {
     // Handle request
     return result;
   });
   ```

2. **Preload Script** (`src/preload/index.ts`): Expose to renderer
   ```typescript
   contextBridge.exposeInMainWorld('api', {
     methodName: (args) => ipcRenderer.invoke('channel:name', args),
   });
   ```

3. **Type Definitions** (`src/preload/index.ts`): Update global Window interface
   ```typescript
   declare global {
     interface Window {
       api: {
         methodName: (args: Type) => Promise<Result>;
       };
     }
   }
   ```

4. **Shared Types** (`src/shared/types.ts`): Add any shared interfaces

## Working with AI Services

All AI service calls must happen in the main process. Never expose API keys to the renderer process.

To add AI functionality:
1. Initialize the service in `src/main/index.ts` (preferably in the `'ready'` event)
2. Create IPC handlers that call `aiService` methods
3. Expose handlers via preload script
4. Call from renderer using `window.api`

See `USAGE.md` for detailed examples of integrating Anthropic, Ollama, and custom HTTP requests.

## Game Architecture (SCRAMBONI)

The renderer process contains a complete word unscrambling game with the following structure:

**Game Modules** (`src/renderer/game/`):
- `GameController.ts` - Main controller coordinating all game systems
- `GameState.ts` - Centralized state manager with reactive subscriptions
- `WordEngine.ts` - Word selection, scrambling, scoring logic
- `AudioEngine.ts` - Web Audio API for retro 8-bit sound effects
- `UIRenderer.ts` - DOM rendering and visual effects
- `words.json` - Word database organized by difficulty

**Key Patterns**:
- State management uses observer pattern with subscriptions
- All game logic is pure TypeScript (no frameworks)
- LocalStorage used for persistence (scores, settings, stats)
- CSS animations for visual effects

See `GAME_README.md` for complete game documentation.

## Platform-Specific Features

The preload script exposes `window.api.platform` containing the current platform (`'darwin'`, `'win32'`, `'linux'`). Use this for platform-specific UI/behavior.

Window controls (minimize/maximize/close) are implemented because `titleBarStyle: 'hidden'` is used for custom title bar support.

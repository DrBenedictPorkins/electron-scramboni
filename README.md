# Electron Scramboni

A modern Electron application built with TypeScript, Vite, and integrated with AI SDKs.

## Features

- **Electron Forge** with Vite for fast development and building
- **TypeScript** for type-safe code
- **Secure IPC** communication with context isolation
- **AI Integration**:
  - Anthropic AI SDK (Claude)
  - Ollama (local LLM)
  - Axios for HTTP requests

## Project Structure

```
electron-scramboni/
├── src/
│   ├── main/              # Main process (Node.js)
│   │   ├── index.ts       # Main entry point
│   │   └── services/      # Service modules
│   │       └── ai-service.ts
│   ├── renderer/          # Renderer process (Browser)
│   │   ├── index.html
│   │   ├── index.ts
│   │   └── styles.css
│   ├── preload/           # Preload scripts
│   │   └── index.ts
│   └── shared/            # Shared types
│       └── types.ts
├── forge.config.ts        # Electron Forge configuration
├── vite.*.config.ts       # Vite configurations
└── tsconfig.json          # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

All dependencies are already installed.

### Development

Start the application in development mode with hot reload:

```bash
npm start
```

### Building

Package the application:

```bash
npm run package
```

Create distributables:

```bash
npm run make
```

## SDK Usage

### Anthropic AI (Claude)

The Anthropic SDK is available in the main process through the AI Service:

```typescript
import { aiService } from './services/ai-service';

// Initialize
aiService.initAnthropic({ apiKey: 'your-api-key' });

// Use
const response = await aiService.sendToAnthropic([
  { role: 'user', content: 'Hello, Claude!' }
]);
```

### Ollama

For local LLM integration:

```typescript
import { aiService } from './services/ai-service';

// Initialize
aiService.initOllama();

// Use
const response = await aiService.sendToOllama([
  { role: 'user', content: 'Hello!' }
]);
```

### Axios

For custom HTTP requests:

```typescript
import { aiService } from './services/ai-service';

const data = await aiService.makeHttpRequest('https://api.example.com/data');
```

## Security

This application follows Electron security best practices:

- Context isolation enabled
- Node integration disabled
- Sandbox enabled
- Content Security Policy configured
- Preload script for secure IPC communication

## Technologies

- **Electron** - Cross-platform desktop apps
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool with HMR
- **Electron Forge** - Complete Electron toolchain
- **Anthropic AI SDK** - Claude API integration
- **Ollama** - Local LLM integration
- **Axios** - Promise-based HTTP client

## License

ISC

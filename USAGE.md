# Using the AI SDKs in Electron Scramboni

This guide shows how to use the integrated AI SDKs in your Electron application.

## AI Service Location

The AI service is located at `/workspace/electron-scramboni/src/main/services/ai-service.ts`

## Using Anthropic AI SDK

### Step 1: Initialize in Main Process

```typescript
import { aiService } from './services/ai-service';

// Initialize with your API key (do this on app startup)
aiService.initAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'your-api-key-here'
});
```

### Step 2: Create IPC Handler

Add to your IPC handlers in `src/main/index.ts`:

```typescript
import { aiService } from './services/ai-service';

ipcMain.handle('ai:claude', async (_, messages: ApiMessage[]) => {
  try {
    const response = await aiService.sendToAnthropic(messages);
    return response;
  } catch (error) {
    console.error('Claude API error:', error);
    throw error;
  }
});
```

### Step 3: Expose in Preload Script

Add to `src/preload/index.ts`:

```typescript
contextBridge.exposeInMainWorld('api', {
  // ... existing methods
  askClaude: (messages: ApiMessage[]) => ipcRenderer.invoke('ai:claude', messages),
});
```

### Step 4: Call from Renderer

```typescript
const response = await window.api.askClaude([
  { role: 'user', content: 'What is TypeScript?' }
]);
console.log(response.content);
```

## Using Ollama

### Step 1: Initialize in Main Process

```typescript
import { aiService } from './services/ai-service';

// Initialize with default or custom host
aiService.initOllama({
  baseUrl: 'http://localhost:11434' // optional, this is the default
});
```

### Step 2: Create IPC Handler

```typescript
ipcMain.handle('ai:ollama', async (_, messages: ApiMessage[], model: string) => {
  try {
    const response = await aiService.sendToOllama(messages, model || 'llama2');
    return response;
  } catch (error) {
    console.error('Ollama error:', error);
    throw error;
  }
});

ipcMain.handle('ai:ollama:check', async () => {
  return await aiService.checkOllamaAvailability();
});
```

### Step 3: Use from Renderer

```typescript
// Check if Ollama is available
const isAvailable = await window.api.checkOllama();

if (isAvailable) {
  const response = await window.api.askOllama([
    { role: 'user', content: 'Hello!' }
  ], 'llama2');
  console.log(response.content);
}
```

## Using Axios for Custom APIs

### Example: Custom API Request

```typescript
import { aiService } from './services/ai-service';

// In main process
const data = await aiService.makeHttpRequest('https://api.example.com/endpoint', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN'
  },
  data: {
    query: 'example'
  }
});
```

## Environment Variables

Create a `.env` file in the project root:

```env
ANTHROPIC_API_KEY=sk-ant-xxxxx
OLLAMA_HOST=http://localhost:11434
```

Then install `dotenv`:

```bash
npm install dotenv
```

And load it in `src/main/index.ts`:

```typescript
import * as dotenv from 'dotenv';
dotenv.config();
```

## Security Best Practices

1. **Never expose API keys to the renderer process**
   - Always keep API keys in the main process
   - Use IPC to communicate between processes

2. **Validate all IPC inputs**
   - Check message types and content
   - Sanitize user inputs before sending to APIs

3. **Handle errors gracefully**
   - Use try-catch blocks
   - Provide user-friendly error messages
   - Log errors for debugging

4. **Rate limiting**
   - Implement rate limiting for API calls
   - Queue requests if needed

## Complete Example

Here's a complete example showing all three SDKs:

```typescript
// src/main/index.ts
import { app, BrowserWindow, ipcMain } from 'electron';
import { aiService } from './services/ai-service';
import type { ApiMessage } from '../shared/types';

// Initialize on app ready
app.on('ready', () => {
  // Initialize AI services
  aiService.initAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || ''
  });

  aiService.initOllama();

  createWindow();
  registerAIHandlers();
});

function registerAIHandlers() {
  // Anthropic Claude
  ipcMain.handle('ai:claude', async (_, messages: ApiMessage[]) => {
    return await aiService.sendToAnthropic(messages);
  });

  // Ollama
  ipcMain.handle('ai:ollama', async (_, messages: ApiMessage[], model: string) => {
    return await aiService.sendToOllama(messages, model);
  });

  ipcMain.handle('ai:ollama:check', async () => {
    return await aiService.checkOllamaAvailability();
  });

  // Custom HTTP request
  ipcMain.handle('http:request', async (_, url: string, options: any) => {
    return await aiService.makeHttpRequest(url, options);
  });
}
```

## Type Definitions

All types are defined in `src/shared/types.ts`:

```typescript
export interface ApiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ApiResponse {
  content: string;
  model: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}
```

## Testing

You can test the SDKs in the development console:

1. Start the app: `npm start`
2. Open DevTools (should open automatically in dev mode)
3. Test in the console:

```javascript
// Test Anthropic
window.api.askClaude([
  { role: 'user', content: 'Hello!' }
]).then(console.log);

// Test Ollama
window.api.checkOllama().then(available => {
  if (available) {
    window.api.askOllama([
      { role: 'user', content: 'Hello!' }
    ], 'llama2').then(console.log);
  }
});
```

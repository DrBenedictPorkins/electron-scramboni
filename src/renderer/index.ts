import './game.css';
import { GameController } from './game/GameController';
import { UIRenderer } from './game/UIRenderer';

// Main renderer entry point for SCRAMBONI
console.log('SCRAMBONI v1.0 - Initializing...');

// Initialize the game
async function initGame() {
  const gameRoot = document.getElementById('game-root');
  if (!gameRoot) {
    console.error('Game root element not found!');
    return;
  }

  // Create game controller
  const controller = new GameController();
  const renderer = new UIRenderer(gameRoot, controller);

  // Subscribe to state changes and re-render
  controller.subscribe((state) => {
    renderer.render(state);
  });

  // Initial render
  renderer.render(controller.getState());

  // Start boot sequence
  await controller.boot();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

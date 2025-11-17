import { GameState, Difficulty } from './GameState';
import { GameController } from './GameController';

export class UIRenderer {
  private container: HTMLElement;
  private controller: GameController;
  private draggedElement: HTMLElement | null = null;
  private draggedIndex: number = -1;

  constructor(container: HTMLElement, controller: GameController) {
    this.container = container;
    this.controller = controller;
  }

  /**
   * Render the UI based on current state
   */
  render(state: GameState): void {
    // Update theme classes
    this.container.className = 'game-container';
    this.container.classList.add(`theme-${state.settings.colorScheme}`);
    if (state.settings.crtEffect) {
      this.container.classList.add('crt-effect');
    }

    // Render current screen
    this.container.innerHTML = this.renderScreen(state);

    // Attach event listeners
    this.attachEventListeners(state);
  }

  /**
   * Render appropriate screen based on state
   */
  private renderScreen(state: GameState): string {
    const settingsBar = this.renderSettingsBar(state);

    switch (state.screen) {
      case 'boot':
        return this.renderBootScreen() + settingsBar;
      case 'title':
        return this.renderTitleScreen() + settingsBar;
      case 'difficulty':
        return this.renderDifficultyScreen() + settingsBar;
      case 'levelInfo':
        return this.renderLevelInfoScreen(state) + settingsBar;
      case 'playing':
        return this.renderGameScreen(state) + settingsBar;
      case 'roundResult':
        return this.renderResultScreen(state) + settingsBar;
      case 'levelComplete':
        return this.renderLevelCompleteScreen(state) + settingsBar;
      default:
        return settingsBar;
    }
  }

  private renderBootScreen(): string {
    return `
      <div class="screen active boot-screen">
        <div class="boot-text">
          ╔═══════════════════════════════╗<br>
          ║   SCRAMBONI SYSTEM v1.0       ║<br>
          ║   Copyright 1985              ║<br>
          ╚═══════════════════════════════╝<br>
          <br>
          LOADING WORD DATABASE...<br>
          <br>
          <div class="progress-bar">
            <div class="progress-fill" id="boot-progress"></div>
          </div>
          <br>
          INITIALIZING SYSTEM<span class="cursor-blink">_</span>
        </div>
      </div>
    `;
  }

  private renderTitleScreen(): string {
    return `
      <div class="screen active title-screen">
        <div class="title-logo">
          ╔═══════════════════════════╗<br>
          ║   S C R A M B O N I       ║<br>
          ╚═══════════════════════════╝
        </div>
        <div class="start-prompt" data-action="start">
          &gt; PRESS ANY KEY TO START &lt;
        </div>
      </div>
    `;
  }

  private renderDifficultyScreen(): string {
    return `
      <div class="screen active">
        <div class="difficulty-menu">
          <div class="menu-title">SELECT DIFFICULTY</div>
          <div class="menu-option" data-difficulty="easy">
            EASY
            <div class="difficulty-desc">4-5 LETTERS | 30 SEC</div>
          </div>
          <div class="menu-option" data-difficulty="normal">
            NORMAL
            <div class="difficulty-desc">5-7 LETTERS | 35 SEC</div>
          </div>
          <div class="menu-option" data-difficulty="hard">
            HARD
            <div class="difficulty-desc">7-9 LETTERS | 32 SEC</div>
          </div>
          <div class="menu-option" data-difficulty="insane">
            INSANE
            <div class="difficulty-desc">9-12 LETTERS | 36 SEC</div>
          </div>
        </div>
      </div>
    `;
  }

  private renderLevelInfoScreen(state: GameState): string {
    if (!state.difficulty) return '';

    return `
      <div class="screen active">
        <div class="info-card">
          <div class="info-title">LEVEL ${state.currentLevel}</div>
          <div class="info-subtitle">"${this.getDifficultyDescription(state.difficulty)}"</div>
          <div class="info-details">
            ROUNDS: ${state.roundsPerLevel}<br>
            TARGET SCORE: ${state.levelThreshold} PTS<br>
            CURRENT SCORE: ${state.score} PTS<br>
            COMBO MULTIPLIER: x${state.comboMultiplier}
          </div>
          <button class="info-button" data-action="start-level">
            PRESS ENTER
          </button>
        </div>
      </div>
    `;
  }

  private renderGameScreen(state: GameState): string {
    const timerClass = state.timeRemaining <= 5 ? 'timer warning' : 'timer';

    return `
      <div class="screen active game-screen">
        <div class="game-header">
          <div class="stat-item">
            <div class="stat-label">LEVEL</div>
            <div class="stat-value">${state.currentLevel}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">ROUND</div>
            <div class="stat-value">${state.currentRound}/${state.roundsPerLevel}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">SCORE</div>
            <div class="stat-value">${state.score}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">COMBO</div>
            <div class="stat-value">x${state.comboMultiplier}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">TIME</div>
            <div class="stat-value ${timerClass}">${state.timeRemaining}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">PROGRESS</div>
            <div class="stat-value">${state.levelProgress}/${state.levelThreshold}</div>
          </div>
        </div>

        <div class="word-area">
          <div class="tiles-container" id="tiles-container">
            ${state.currentArrangement.map((letter, index) => `
              <div class="letter-tile"
                   data-index="${index}"
                   draggable="true">
                ${letter}
              </div>
            `).join('')}
          </div>

          <div class="game-controls">
            <button class="game-button" data-action="rescramble">
              Rescramble
            </button>
            <button class="game-button" data-action="hint" ${state.powerUps.hint <= 0 ? 'disabled' : ''}>
              Hint (${state.powerUps.hint})
            </button>
            <button class="game-button" data-action="menu">
              Menu
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderResultScreen(state: GameState): string {
    const isSuccess = state.currentArrangement.join('') === state.targetWord;
    const resultClass = isSuccess ? 'success' : 'failure';
    const title = isSuccess ? 'SUCCESS!' : 'TIME UP!';
    const emoji = isSuccess ? '★ ★ ★' : '✗ ✗ ✗';

    return `
      <div class="screen active result-screen">
        <div class="result-title ${resultClass}">${title}</div>
        <div class="result-animation">${emoji}</div>
        <div class="result-word">
          WORD: ${state.targetWord}
        </div>
        ${isSuccess ? `
          <div class="result-score">
            TIME BONUS: +${state.timeRemaining * 5}<br>
            COMBO: x${state.comboMultiplier}<br>
            TOTAL: ${state.score} PTS
          </div>
        ` : ''}
        <div class="mt-20" style="font-size: 12px;">
          ${isSuccess ? 'NEXT ROUND IN 3 SECONDS...' : 'BETTER LUCK NEXT TIME...'}
        </div>
      </div>
    `;
  }

  private renderLevelCompleteScreen(state: GameState): string {
    return `
      <div class="screen active result-screen">
        <div class="result-title success">LEVEL ${state.currentLevel - 1} COMPLETE!</div>
        <div class="result-animation">♕ ♕ ♕</div>
        <div class="result-score">
          TOTAL SCORE: ${state.score}<br>
          NEW LEVEL: ${state.currentLevel}<br>
          <br>
          POWER-UPS EARNED:<br>
          FREEZE TIME: ${state.powerUps.freeze}<br>
          DOUBLE POINTS: ${state.powerUps.double}<br>
          HINTS REFILLED: ${state.powerUps.hint}
        </div>
        <button class="info-button mt-30" data-action="continue">
          CONTINUE
        </button>
        <button class="info-button mt-20" data-action="menu">
          MAIN MENU
        </button>
      </div>
    `;
  }

  private renderSettingsBar(state: GameState): string {
    return `
      <div class="settings-bar">
        <button class="setting-button ${state.settings.soundEnabled ? 'active' : ''}"
                data-action="toggle-sound"
                title="Toggle Sound">
          ${state.settings.soundEnabled ? '♪' : '♪'}
        </button>
        <button class="setting-button ${state.settings.crtEffect ? 'active' : ''}"
                data-action="toggle-crt"
                title="Toggle CRT Effect">
          CRT
        </button>
        <button class="setting-button"
                data-action="cycle-color"
                title="Change Color">
          ${state.settings.colorScheme[0].toUpperCase()}
        </button>
      </div>
    `;
  }

  /**
   * Attach event listeners to interactive elements
   */
  private attachEventListeners(state: GameState): void {
    // Action buttons
    this.container.querySelectorAll('[data-action]').forEach(el => {
      el.addEventListener('click', (e) => {
        const action = (e.currentTarget as HTMLElement).dataset.action;
        this.handleAction(action, state);
      });
    });

    // Difficulty selection
    this.container.querySelectorAll('[data-difficulty]').forEach(el => {
      el.addEventListener('click', (e) => {
        const difficulty = (e.currentTarget as HTMLElement).dataset.difficulty as Difficulty;
        this.controller.selectDifficulty(difficulty);
      });
    });

    // Drag and drop for tiles
    if (state.screen === 'playing') {
      this.attachDragListeners();
    }

    // Boot screen progress animation
    if (state.screen === 'boot') {
      this.animateBootProgress();
    }

    // Keyboard shortcuts
    this.attachKeyboardListeners(state);

    // Success/failure flash effects
    if (state.screen === 'roundResult') {
      const isSuccess = state.currentArrangement.join('') === state.targetWord;
      this.container.classList.add(isSuccess ? 'flash-success' : 'flash-failure');
      setTimeout(() => {
        this.container.classList.remove('flash-success', 'flash-failure');
      }, 500);

      if (isSuccess) {
        this.createConfetti();
      }
    }
  }

  private handleAction(action: string | undefined, state: GameState): void {
    switch (action) {
      case 'start':
        this.controller.startGame();
        break;
      case 'start-level':
        this.controller.startLevel();
        break;
      case 'rescramble':
        this.controller.rescramble();
        break;
      case 'hint':
        this.controller.useHint();
        break;
      case 'continue':
        this.controller.continueToNextLevel();
        break;
      case 'menu':
        if (confirm('Return to main menu? Your progress will be lost.')) {
          this.controller.returnToMenu();
        }
        break;
      case 'toggle-sound':
        this.controller.toggleSound();
        break;
      case 'toggle-crt':
        this.controller.toggleCRT();
        break;
      case 'cycle-color':
        this.controller.cycleColorScheme();
        break;
    }
  }

  private attachDragListeners(): void {
    const tiles = this.container.querySelectorAll('.letter-tile');

    tiles.forEach((tile, index) => {
      const element = tile as HTMLElement;

      element.addEventListener('dragstart', (e) => {
        this.draggedElement = element;
        this.draggedIndex = index;
        element.classList.add('dragging');
        this.controller.startDrag(index);
      });

      element.addEventListener('dragend', (e) => {
        element.classList.remove('dragging');
        this.draggedElement = null;
      });

      element.addEventListener('dragover', (e) => {
        e.preventDefault();
        element.classList.add('drop-target');
      });

      element.addEventListener('dragleave', (e) => {
        element.classList.remove('drop-target');
      });

      element.addEventListener('drop', (e) => {
        e.preventDefault();
        element.classList.remove('drop-target');
        this.controller.dropTile(index);
      });
    });
  }

  private attachKeyboardListeners(state: GameState): void {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (state.screen === 'title') {
        this.controller.startGame();
      } else if (state.screen === 'levelInfo' && e.key === 'Enter') {
        this.controller.startLevel();
      }
    };

    document.addEventListener('keypress', handleKeyPress, { once: true });
  }

  private animateBootProgress(): void {
    const progressBar = this.container.querySelector('#boot-progress') as HTMLElement;
    if (progressBar) {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 5;
        progressBar.style.width = `${progress}%`;
        if (progress >= 100) {
          clearInterval(interval);
        }
      }, 100);
    }
  }

  private createConfetti(): void {
    const symbols = ['★', '◆', '●', '■', '▲'];
    const confettiCount = 20;

    for (let i = 0; i < confettiCount; i++) {
      setTimeout(() => {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.animationDuration = `${2 + Math.random() * 2}s`;
        confetti.style.color = `hsl(${Math.random() * 360}, 100%, 50%)`;

        this.container.appendChild(confetti);

        setTimeout(() => confetti.remove(), 4000);
      }, i * 100);
    }
  }

  private getDifficultyDescription(difficulty: Difficulty): string {
    const descriptions = {
      easy: 'ROOKIE SCRAMBLER',
      normal: 'WORD WARRIOR',
      hard: 'PUZZLE MASTER',
      insane: 'UNSCRAMBLE DEITY'
    };
    return descriptions[difficulty];
  }
}

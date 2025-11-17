import { GameStateManager, GameState, Difficulty } from './GameState';
import { WordEngine } from './WordEngine';
import { AudioEngine } from './AudioEngine';

export class GameController {
  private stateManager: GameStateManager;
  private wordEngine: WordEngine;
  private audio: AudioEngine;
  private timerInterval: number | null = null;
  private draggedTileIndex: number | null = null;

  constructor() {
    this.stateManager = new GameStateManager();
    this.wordEngine = new WordEngine();
    this.audio = new AudioEngine();
  }

  /**
   * Get current state
   */
  getState(): GameState {
    return this.stateManager.getState();
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: GameState) => void): () => void {
    return this.stateManager.subscribe(listener);
  }

  /**
   * Initialize the game - boot sequence
   */
  async boot(): Promise<void> {
    this.stateManager.setState({ screen: 'boot' });
    this.audio.bootSound();

    // Simulate boot loading
    await this.simulateProgress(2000);

    this.stateManager.setState({ screen: 'title' });
  }

  /**
   * Start game from title screen
   */
  startGame(): void {
    this.audio.menuSelect();
    this.stateManager.setState({ screen: 'difficulty' });
  }

  /**
   * Select difficulty and start first level
   */
  selectDifficulty(difficulty: Difficulty): void {
    this.audio.menuSelect();
    this.stateManager.resetGame();
    this.stateManager.setState({
      difficulty,
      screen: 'levelInfo'
    });
  }

  /**
   * Start level after info card
   */
  startLevel(): void {
    this.audio.menuSelect();
    this.startRound();
  }

  /**
   * Start a new round
   */
  private startRound(): void {
    const state = this.getState();
    if (!state.difficulty) return;

    // Get new word
    const targetWord = this.wordEngine.getRandomWord(state.difficulty);
    const scrambledWord = this.wordEngine.scrambleWord(targetWord);
    const currentArrangement = scrambledWord.split('');
    const maxTime = this.wordEngine.getTimeLimit(state.difficulty, targetWord.length);

    this.stateManager.setState({
      screen: 'playing',
      targetWord,
      scrambledWord,
      currentArrangement,
      timeRemaining: maxTime,
      maxTime,
      timerActive: true
    });

    this.startTimer();
  }

  /**
   * Start countdown timer
   */
  private startTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.timerInterval = window.setInterval(() => {
      const state = this.getState();

      if (!state.timerActive) {
        this.stopTimer();
        return;
      }

      const newTime = state.timeRemaining - 1;

      // Warning beeps
      if (newTime <= 5 && newTime > 0) {
        this.audio.warningTick();
      }

      if (newTime <= 0) {
        this.stopTimer();
        this.handleTimeout();
      } else {
        this.stateManager.setState({ timeRemaining: newTime });
      }
    }, 1000);
  }

  /**
   * Stop timer
   */
  private stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.stateManager.setState({ timerActive: false });
  }

  /**
   * Handle tile drag start
   */
  startDrag(index: number): void {
    this.draggedTileIndex = index;
    this.audio.tileClick();
  }

  /**
   * Handle tile drop/swap
   */
  dropTile(targetIndex: number): void {
    const state = this.getState();

    if (this.draggedTileIndex === null || this.draggedTileIndex === targetIndex) {
      this.draggedTileIndex = null;
      return;
    }

    // Swap tiles
    const newArrangement = [...state.currentArrangement];
    const temp = newArrangement[this.draggedTileIndex];
    newArrangement[this.draggedTileIndex] = newArrangement[targetIndex];
    newArrangement[targetIndex] = temp;

    this.audio.tileSwap();
    this.stateManager.setState({ currentArrangement: newArrangement });
    this.draggedTileIndex = null;

    // Check if solved
    if (this.wordEngine.isCorrect(newArrangement, state.targetWord)) {
      this.handleSuccess();
    }
  }

  /**
   * Rescramble the current word
   */
  rescramble(): void {
    const state = this.getState();
    const newScrambled = this.wordEngine.scrambleWord(state.targetWord);
    const newArrangement = newScrambled.split('');

    this.audio.rescramble();
    this.stateManager.setState({
      scrambledWord: newScrambled,
      currentArrangement: newArrangement
    });
  }

  /**
   * Use hint power-up
   */
  useHint(): void {
    const state = this.getState();

    if (state.powerUps.hint <= 0) return;

    // Find first incorrect position
    const targetLetters = state.targetWord.split('');
    let hintIndex = -1;

    for (let i = 0; i < targetLetters.length; i++) {
      if (state.currentArrangement[i] !== targetLetters[i]) {
        hintIndex = i;
        break;
      }
    }

    if (hintIndex === -1) return; // Already solved

    // Find where the correct letter currently is
    const correctLetter = targetLetters[hintIndex];
    const currentIndex = state.currentArrangement.indexOf(correctLetter);

    // Swap to correct position
    const newArrangement = [...state.currentArrangement];
    newArrangement[currentIndex] = newArrangement[hintIndex];
    newArrangement[hintIndex] = correctLetter;

    this.audio.hint();
    this.stateManager.setState({
      currentArrangement: newArrangement,
      powerUps: { ...state.powerUps, hint: state.powerUps.hint - 1 }
    });

    // Check if that solved it
    if (this.wordEngine.isCorrect(newArrangement, state.targetWord)) {
      this.handleSuccess();
    }
  }

  /**
   * Handle successful word solve
   */
  private handleSuccess(): void {
    this.stopTimer();
    const state = this.getState();

    // Calculate score
    const points = this.wordEngine.calculateScore(
      state.targetWord.length,
      state.timeRemaining,
      state.currentLevel,
      state.comboMultiplier,
      state.doublePointsActive
    );

    // Update combo
    const newConsecutive = state.consecutiveCorrect + 1;
    const newCombo = Math.min(4, 1 + Math.floor(newConsecutive / 2));

    // Update progress
    const newScore = state.score + points;
    const newLevelProgress = state.levelProgress + points;

    // Update stats
    const newStats = {
      ...state.stats,
      totalWordsPlayed: state.stats.totalWordsPlayed + 1,
      totalWordsSolved: state.stats.totalWordsSolved + 1,
      totalScore: state.stats.totalScore + points,
      highScore: Math.max(state.stats.highScore, newScore),
      currentStreak: state.stats.currentStreak + 1,
      longestStreak: Math.max(state.stats.longestStreak, state.stats.currentStreak + 1)
    };

    this.audio.success();

    this.stateManager.setState({
      screen: 'roundResult',
      score: newScore,
      levelProgress: newLevelProgress,
      consecutiveCorrect: newConsecutive,
      comboMultiplier: newCombo,
      stats: newStats,
      doublePointsActive: false
    });

    // Check if level up
    setTimeout(() => {
      if (newLevelProgress >= state.levelThreshold) {
        this.levelUp();
      } else {
        this.nextRound();
      }
    }, 3000);
  }

  /**
   * Handle timeout (failed to solve)
   */
  private handleTimeout(): void {
    const state = this.getState();

    // Update stats
    const newStats = {
      ...state.stats,
      totalWordsPlayed: state.stats.totalWordsPlayed + 1,
      currentStreak: 0
    };

    this.audio.failure();

    this.stateManager.setState({
      screen: 'roundResult',
      consecutiveCorrect: 0,
      comboMultiplier: 1,
      stats: newStats
    });

    setTimeout(() => {
      this.nextRound();
    }, 3000);
  }

  /**
   * Advance to next round
   */
  private nextRound(): void {
    const state = this.getState();
    const nextRound = state.currentRound + 1;

    if (nextRound > state.roundsPerLevel) {
      // Level complete but didn't reach threshold
      this.stateManager.setState({
        screen: 'levelComplete',
        currentRound: 1
      });
    } else {
      this.stateManager.setState({ currentRound: nextRound });
      this.startRound();
    }
  }

  /**
   * Level up!
   */
  private levelUp(): void {
    const state = this.getState();
    const newLevel = state.currentLevel + 1;
    const newThreshold = this.wordEngine.getLevelThreshold(newLevel);

    this.audio.levelUp();

    this.stateManager.setState({
      screen: 'levelComplete',
      currentLevel: newLevel,
      currentRound: 1,
      levelProgress: 0,
      levelThreshold: newThreshold,
      powerUps: {
        freeze: state.powerUps.freeze + 1,
        double: state.powerUps.double + 1,
        hint: 3
      }
    });
  }

  /**
   * Continue after level complete
   */
  continueToNextLevel(): void {
    this.audio.menuSelect();
    this.stateManager.setState({ screen: 'levelInfo' });
  }

  /**
   * Return to main menu
   */
  returnToMenu(): void {
    this.stopTimer();
    this.audio.menuSelect();
    this.stateManager.setState({ screen: 'title' });
  }

  /**
   * Toggle sound
   */
  toggleSound(): void {
    const state = this.getState();
    const newSoundEnabled = !state.settings.soundEnabled;

    this.audio.setEnabled(newSoundEnabled);
    this.stateManager.setState({
      settings: { ...state.settings, soundEnabled: newSoundEnabled }
    });
  }

  /**
   * Toggle CRT effect
   */
  toggleCRT(): void {
    const state = this.getState();
    this.stateManager.setState({
      settings: { ...state.settings, crtEffect: !state.settings.crtEffect }
    });
  }

  /**
   * Change color scheme
   */
  cycleColorScheme(): void {
    const state = this.getState();
    const schemes: Array<'green' | 'amber' | 'cyan'> = ['green', 'amber', 'cyan'];
    const currentIndex = schemes.indexOf(state.settings.colorScheme);
    const nextScheme = schemes[(currentIndex + 1) % schemes.length];

    this.stateManager.setState({
      settings: { ...state.settings, colorScheme: nextScheme }
    });
  }

  /**
   * Simulate progress bar loading
   */
  private simulateProgress(duration: number): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, duration);
    });
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.stopTimer();
  }
}

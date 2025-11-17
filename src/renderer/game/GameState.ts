export type GameScreen = 'boot' | 'title' | 'difficulty' | 'levelInfo' | 'playing' | 'roundResult' | 'levelComplete' | 'gameOver';
export type Difficulty = 'easy' | 'normal' | 'hard' | 'insane';

export interface GameSettings {
  soundEnabled: boolean;
  crtEffect: boolean;
  colorScheme: 'green' | 'amber' | 'cyan';
}

export interface PlayerStats {
  totalWordsPlayed: number;
  totalWordsSolved: number;
  totalScore: number;
  highScore: number;
  currentStreak: number;
  longestStreak: number;
  lastPlayedDate: string;
}

export interface PowerUp {
  type: 'freeze' | 'double' | 'hint';
  count: number;
}

export interface GameState {
  screen: GameScreen;
  difficulty: Difficulty | null;

  // Current game session
  currentLevel: number;
  currentRound: number;
  roundsPerLevel: number;
  score: number;
  comboMultiplier: number;
  consecutiveCorrect: number;

  // Current word
  targetWord: string;
  scrambledWord: string;
  currentArrangement: string[];

  // Timer
  timeRemaining: number;
  maxTime: number;
  timerActive: boolean;

  // Power-ups
  powerUps: {
    freeze: number;
    double: number;
    hint: number;
  };
  doublePointsActive: boolean;

  // Progress
  levelProgress: number;
  levelThreshold: number;

  // Stats & Settings
  stats: PlayerStats;
  settings: GameSettings;

  // High scores (top 10)
  highScores: Array<{ initials: string; score: number; level: number }>;
}

export const INITIAL_STATE: GameState = {
  screen: 'boot',
  difficulty: null,

  currentLevel: 1,
  currentRound: 1,
  roundsPerLevel: 5,
  score: 0,
  comboMultiplier: 1,
  consecutiveCorrect: 0,

  targetWord: '',
  scrambledWord: '',
  currentArrangement: [],

  timeRemaining: 30,
  maxTime: 30,
  timerActive: false,

  powerUps: {
    freeze: 0,
    double: 0,
    hint: 3
  },
  doublePointsActive: false,

  levelProgress: 0,
  levelThreshold: 200,

  stats: {
    totalWordsPlayed: 0,
    totalWordsSolved: 0,
    totalScore: 0,
    highScore: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastPlayedDate: ''
  },

  settings: {
    soundEnabled: true,
    crtEffect: true,
    colorScheme: 'green'
  },

  highScores: []
};

export class GameStateManager {
  private state: GameState;
  private listeners: Array<(state: GameState) => void> = [];

  constructor(initialState: GameState = INITIAL_STATE) {
    this.state = { ...initialState };
    this.loadFromStorage();
  }

  getState(): GameState {
    return { ...this.state };
  }

  setState(updater: Partial<GameState> | ((state: GameState) => Partial<GameState>)): void {
    const update = typeof updater === 'function' ? updater(this.state) : updater;
    this.state = { ...this.state, ...update };
    this.notifyListeners();
    this.saveToStorage();
  }

  subscribe(listener: (state: GameState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.getState()));
  }

  private saveToStorage(): void {
    const toSave = {
      stats: this.state.stats,
      settings: this.state.settings,
      highScores: this.state.highScores
    };
    localStorage.setItem('scramboni_data', JSON.stringify(toSave));
  }

  private loadFromStorage(): void {
    const saved = localStorage.getItem('scramboni_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.state.stats = data.stats || this.state.stats;
        this.state.settings = data.settings || this.state.settings;
        this.state.highScores = data.highScores || this.state.highScores;
      } catch (e) {
        console.error('Failed to load saved data:', e);
      }
    }
  }

  resetGame(): void {
    this.setState({
      currentLevel: 1,
      currentRound: 1,
      score: 0,
      comboMultiplier: 1,
      consecutiveCorrect: 0,
      levelProgress: 0,
      levelThreshold: 200,
      powerUps: { freeze: 0, double: 0, hint: 3 },
      doublePointsActive: false
    });
  }
}

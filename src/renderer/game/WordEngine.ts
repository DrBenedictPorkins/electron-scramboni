import { Difficulty } from './GameState';
import wordsData from './words.json';

interface WordDatabase {
  [key: string]: {
    description: string;
    wordLength: [number, number];
    timePerLetter: number;
    words: string[];
  };
}

const WORDS: WordDatabase = wordsData as WordDatabase;

export class WordEngine {
  private usedWords: Set<string> = new Set();

  /**
   * Get a random word for the given difficulty
   */
  getRandomWord(difficulty: Difficulty): string {
    const wordList = WORDS[difficulty].words;
    const availableWords = wordList.filter(word => !this.usedWords.has(word));

    // Reset if we've used all words
    if (availableWords.length === 0) {
      this.usedWords.clear();
      return this.getRandomWord(difficulty);
    }

    const word = availableWords[Math.floor(Math.random() * availableWords.length)];
    this.usedWords.add(word);
    return word.toUpperCase();
  }

  /**
   * Scramble a word - ensures it's different from original
   */
  scrambleWord(word: string): string {
    const letters = word.split('');
    let scrambled: string[];
    let attempts = 0;
    const maxAttempts = 100;

    do {
      scrambled = this.shuffle([...letters]);
      attempts++;
    } while (scrambled.join('') === word && attempts < maxAttempts);

    // If we couldn't scramble differently (unlikely), just reverse it
    if (scrambled.join('') === word) {
      scrambled = letters.reverse();
    }

    return scrambled.join('');
  }

  /**
   * Fisher-Yates shuffle algorithm
   */
  private shuffle<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /**
   * Check if the current arrangement is correct
   */
  isCorrect(arrangement: string[], targetWord: string): boolean {
    return arrangement.join('') === targetWord;
  }

  /**
   * Get time limit for a word based on difficulty
   */
  getTimeLimit(difficulty: Difficulty, wordLength: number): number {
    const timePerLetter = WORDS[difficulty].timePerLetter;
    return Math.max(15, wordLength * timePerLetter);
  }

  /**
   * Calculate score for solving a word
   */
  calculateScore(
    wordLength: number,
    timeRemaining: number,
    level: number,
    comboMultiplier: number,
    doublePoints: boolean
  ): number {
    const baseScore = wordLength * 10;
    const timeBonus = timeRemaining * 5;
    const levelMultiplier = 1 + (level - 1) * 0.5;

    let total = (baseScore + timeBonus) * levelMultiplier * comboMultiplier;

    if (doublePoints) {
      total *= 2;
    }

    return Math.floor(total);
  }

  /**
   * Get level threshold (points needed to advance)
   */
  getLevelThreshold(level: number): number {
    return level * 200;
  }

  /**
   * Get difficulty info
   */
  getDifficultyInfo(difficulty: Difficulty) {
    return WORDS[difficulty];
  }

  /**
   * Reset used words
   */
  reset(): void {
    this.usedWords.clear();
  }
}

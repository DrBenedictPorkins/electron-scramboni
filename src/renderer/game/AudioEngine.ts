/**
 * Retro 8-bit sound effects using Web Audio API
 */
export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Play a beep tone
   */
  private playTone(frequency: number, duration: number, type: OscillatorType = 'square'): void {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  /**
   * Play multiple tones in sequence
   */
  private playSequence(notes: Array<{ freq: number; duration: number }>, type: OscillatorType = 'square'): void {
    if (!this.enabled || !this.audioContext) return;

    let startTime = this.audioContext.currentTime;

    notes.forEach(note => {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext!.destination);

      oscillator.frequency.value = note.freq;
      oscillator.type = type;

      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + note.duration);

      oscillator.start(startTime);
      oscillator.stop(startTime + note.duration);

      startTime += note.duration;
    });
  }

  // Game sounds
  bootSound(): void {
    this.playSequence([
      { freq: 220, duration: 0.1 },
      { freq: 440, duration: 0.1 },
      { freq: 660, duration: 0.2 }
    ]);
  }

  menuMove(): void {
    this.playTone(440, 0.05);
  }

  menuSelect(): void {
    this.playTone(880, 0.1);
  }

  tileClick(): void {
    this.playTone(660, 0.05);
  }

  tileSwap(): void {
    this.playSequence([
      { freq: 440, duration: 0.05 },
      { freq: 550, duration: 0.05 }
    ]);
  }

  rescramble(): void {
    this.playSequence([
      { freq: 220, duration: 0.05 },
      { freq: 330, duration: 0.05 },
      { freq: 440, duration: 0.05 },
      { freq: 330, duration: 0.05 },
      { freq: 220, duration: 0.05 }
    ], 'triangle');
  }

  tick(): void {
    this.playTone(880, 0.03);
  }

  warningTick(): void {
    this.playTone(1320, 0.05);
  }

  success(): void {
    this.playSequence([
      { freq: 523, duration: 0.1 },
      { freq: 659, duration: 0.1 },
      { freq: 784, duration: 0.1 },
      { freq: 1047, duration: 0.3 }
    ], 'sine');
  }

  failure(): void {
    this.playSequence([
      { freq: 392, duration: 0.2 },
      { freq: 311, duration: 0.2 },
      { freq: 247, duration: 0.4 }
    ], 'sawtooth');
  }

  levelUp(): void {
    this.playSequence([
      { freq: 523, duration: 0.1 },
      { freq: 659, duration: 0.1 },
      { freq: 784, duration: 0.1 },
      { freq: 1047, duration: 0.1 },
      { freq: 1319, duration: 0.3 }
    ], 'sine');
  }

  powerUp(): void {
    this.playSequence([
      { freq: 440, duration: 0.08 },
      { freq: 554, duration: 0.08 },
      { freq: 659, duration: 0.08 },
      { freq: 880, duration: 0.15 }
    ], 'triangle');
  }

  hint(): void {
    this.playSequence([
      { freq: 1047, duration: 0.1 },
      { freq: 1319, duration: 0.15 }
    ], 'sine');
  }
}

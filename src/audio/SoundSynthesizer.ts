/**
 * Web Audio API Sound Synthesizer for NovaSphere.
 * Procedurally generates ambient space drones, planet atmosphere sounds, and UI clicks.
 */
export class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private spaceDroneGain: GainNode | null = null;
  private atmosphereGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;

  constructor() {
    // Lazy initialization on first user interaction
  }

  private initCtx() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.setupSpaceDrone();
  }

  private setupSpaceDrone() {
    if (!this.ctx) return;

    // Master Space Ambient Synth
    this.spaceDroneGain = this.ctx.createGain();
    this.spaceDroneGain.gain.setValueAtTime(0.15, this.ctx.currentTime);

    // Deep Sub Oscillator (40 Hz)
    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'sine';
    this.osc1.frequency.setValueAtTime(40, this.ctx.currentTime);

    // Harmonic Swell Oscillator (60 Hz)
    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'sawtooth';
    this.osc2.frequency.setValueAtTime(60, this.ctx.currentTime);

    // Lowpass Filter to create warm cosmic drone
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(120, this.ctx.currentTime);

    this.osc1.connect(this.filter);
    this.osc2.connect(this.filter);
    this.filter.connect(this.spaceDroneGain);
    this.spaceDroneGain.connect(this.ctx.destination);

    this.osc1.start();
    this.osc2.start();
  }

  public playUIClick() {
    this.initCtx();
    if (!this.ctx || this.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  public playPlanetTransitionSound(planetId: string) {
    this.initCtx();
    if (!this.ctx || this.isMuted || !this.filter) return;

    // Shift space drone filter frequency dynamically based on planet type
    let targetFreq = 150;
    if (planetId === 'sun') targetFreq = 400; // Burning plasma noise
    else if (planetId === 'jupiter' || planetId === 'saturn') targetFreq = 250; // Deep gas giant rumble
    else if (planetId === 'mars') targetFreq = 180; // Wind storm drone
    else if (planetId === 'earth') targetFreq = 200;

    this.filter.frequency.exponentialRampToValueAtTime(targetFreq, this.ctx.currentTime + 1.5);
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.spaceDroneGain && this.ctx) {
      this.spaceDroneGain.gain.setValueAtTime(this.isMuted ? 0 : 0.15, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  public setVolume(val: number) { // 0.0 to 1.0
    if (this.spaceDroneGain && this.ctx && !this.isMuted) {
      this.spaceDroneGain.gain.setValueAtTime(val * 0.2, this.ctx.currentTime);
    }
  }
}

export const soundSynth = new SoundSynthesizer();

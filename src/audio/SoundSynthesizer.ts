/**
 * Web Audio API Sound Synthesizer for NovaSphere.
 * Procedurally generates ambient space drones, warp jump transitions,
 * holographic HUD feedback, and surface gravity impact audio.
 */
export class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  public isMuted: boolean = false;
  private masterGain: GainNode | null = null;
  private spaceDroneGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private frequencyDataArray: Uint8Array | null = null;

  constructor() {
    // Lazy initialization on first user interaction
  }

  public initCtx() {
    if (this.ctx) return;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);

    // Setup real-time audio analyzer for HUD spectrum visualization
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.8;
    this.frequencyDataArray = new Uint8Array(this.analyser.frequencyBinCount);

    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.setupSpaceDrone();
  }

  private setupSpaceDrone() {
    if (!this.ctx || !this.masterGain) return;

    // Master Space Ambient Synth
    this.spaceDroneGain = this.ctx.createGain();
    this.spaceDroneGain.gain.setValueAtTime(0.18, this.ctx.currentTime);

    // Deep Sub Oscillator (38 Hz)
    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'sine';
    this.osc1.frequency.setValueAtTime(38, this.ctx.currentTime);

    // Harmonic Swell Oscillator (57 Hz)
    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'sawtooth';
    this.osc2.frequency.setValueAtTime(57, this.ctx.currentTime);

    // Lowpass Filter to create warm cosmic drone
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(110, this.ctx.currentTime);

    this.osc1.connect(this.filter);
    this.osc2.connect(this.filter);
    this.filter.connect(this.spaceDroneGain);
    this.spaceDroneGain.connect(this.masterGain);

    this.osc1.start();
    this.osc2.start();
  }

  public playUIClick() {
    this.initCtx();
    if (!this.ctx || this.isMuted || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(460, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  public playHoloBlip() {
    this.initCtx();
    if (!this.ctx || this.isMuted || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(2200, this.ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  public playWarpJump() {
    this.initCtx();
    if (!this.ctx || this.isMuted || !this.masterGain) return;

    const now = this.ctx.currentTime;

    // 1. High-frequency charge-up swell
    const oscCharge = this.ctx.createOscillator();
    const gainCharge = this.ctx.createGain();
    oscCharge.type = 'sawtooth';
    oscCharge.frequency.setValueAtTime(120, now);
    oscCharge.frequency.exponentialRampToValueAtTime(1200, now + 0.6);

    gainCharge.gain.setValueAtTime(0.001, now);
    gainCharge.gain.linearRampToValueAtTime(0.12, now + 0.4);
    gainCharge.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    // 2. Sub-bass warp boom
    const oscBoom = this.ctx.createOscillator();
    const gainBoom = this.ctx.createGain();
    oscBoom.type = 'sine';
    oscBoom.frequency.setValueAtTime(180, now + 0.3);
    oscBoom.frequency.exponentialRampToValueAtTime(32, now + 1.2);

    gainBoom.gain.setValueAtTime(0.001, now + 0.3);
    gainBoom.gain.linearRampToValueAtTime(0.25, now + 0.5);
    gainBoom.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    oscCharge.connect(gainCharge);
    gainCharge.connect(this.masterGain);

    oscBoom.connect(gainBoom);
    gainBoom.connect(this.masterGain);

    oscCharge.start(now);
    oscCharge.stop(now + 0.7);

    oscBoom.start(now + 0.3);
    oscBoom.stop(now + 1.5);
  }

  public playImpact(intensity: number = 1.0) {
    this.initCtx();
    if (!this.ctx || this.isMuted || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140 * Math.max(0.5, intensity), now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    const targetGain = Math.min(0.3, 0.12 * intensity);
    gain.gain.setValueAtTime(targetGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playPlanetTransitionSound(planetId: string) {
    this.initCtx();
    this.playWarpJump();

    if (!this.ctx || this.isMuted || !this.filter) return;

    // Shift space drone filter frequency dynamically based on planet type
    let targetFreq = 140;
    if (planetId === 'sun') targetFreq = 420; // Burning plasma noise
    else if (planetId === 'jupiter' || planetId === 'saturn') targetFreq = 260; // Deep gas giant rumble
    else if (planetId === 'mars') targetFreq = 190; // Wind storm drone
    else if (planetId === 'earth') targetFreq = 210;
    else if (planetId === 'uranus' || planetId === 'neptune') targetFreq = 280;

    this.filter.frequency.exponentialRampToValueAtTime(targetFreq, this.ctx.currentTime + 1.5);
  }

  public getSpectrumData(): number[] {
    if (!this.analyser || !this.frequencyDataArray || this.isMuted) {
      return [12, 18, 14, 22, 16, 28, 20, 10]; // Idle subtle animation values
    }

    (this.analyser as any).getByteFrequencyData(this.frequencyDataArray);
    const count = 8;
    const step = Math.floor(this.frequencyDataArray.length / count);
    const result: number[] = [];

    for (let i = 0; i < count; i++) {
      const val = this.frequencyDataArray[i * step] || 0;
      result.push(Math.max(6, Math.round((val / 255) * 100)));
    }
    return result;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.8, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  public setVolume(val: number) {
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, val)) * 0.8, this.ctx.currentTime);
    }
  }
}

export const soundSynth = new SoundSynthesizer();

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AmbientSoundType = 'rain' | 'whitenoise' | 'lofi' | 'ocean' | 'cafe' | 'forest';

export interface AmbientSoundInfo {
  id: AmbientSoundType;
  label: string;
  description: string;
  icon: string;
  color: string;
}

export const AMBIENT_SOUND_OPTIONS: AmbientSoundInfo[] = [
  {
    id: 'rain',
    label: 'Gentle Rain',
    description: 'Calming raindrops & soothing rainstorm ambient white noise',
    icon: 'CloudRain',
    color: 'from-blue-500 to-indigo-600'
  },
  {
    id: 'whitenoise',
    label: 'White Noise',
    description: 'Smooth full-spectrum frequency masking to block background distractions',
    icon: 'Radio',
    color: 'from-slate-500 to-zinc-700'
  },
  {
    id: 'lofi',
    label: 'Lo-fi Beats',
    description: 'Mellow chill-hop electric keys, vinyl crackle & warm relaxing rhythm',
    icon: 'Headphones',
    color: 'from-purple-500 to-pink-600'
  },
  {
    id: 'ocean',
    label: 'Ocean Waves',
    description: 'Deep rhythmic shoreline waves swelling and receding',
    icon: 'Waves',
    color: 'from-cyan-500 to-blue-600'
  },
  {
    id: 'forest',
    label: 'Forest Birds',
    description: 'Pine breeze & peaceful morning nature ambience',
    icon: 'Trees',
    color: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'cafe',
    label: 'Cozy Cafe',
    description: 'Warm coffee shop background murmur & gentle ceramic ambience',
    icon: 'Coffee',
    color: 'from-amber-600 to-orange-700'
  }
];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeSound: AmbientSoundType | null = null;
  private isPlaying: boolean = false;
  private volume: number = 0.5;

  // Active nodes & timers cleanup list
  private activeNodes: (AudioNode | number)[] = [];
  private activeIntervals: number[] = [];

  private getAudioContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private initMasterGain(ctx: AudioContext) {
    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, ctx.currentTime);
      this.masterGain.connect(ctx.destination);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getActiveSound(): AmbientSoundType | null {
    return this.activeSound;
  }

  public stop() {
    this.isPlaying = false;
    this.activeIntervals.forEach(id => window.clearInterval(id));
    this.activeIntervals = [];

    this.activeNodes.forEach(item => {
      try {
        if (typeof item === 'number') {
          window.clearTimeout(item);
        } else if ('stop' in item && typeof (item as AudioScheduledSourceNode).stop === 'function') {
          (item as AudioScheduledSourceNode).stop();
        }
        if (typeof item !== 'number' && 'disconnect' in item && typeof item.disconnect === 'function') {
          item.disconnect();
        }
      } catch (e) {
        // node might already be stopped/disconnected
      }
    });
    this.activeNodes = [];
  }

  public play(type: AmbientSoundType) {
    this.stop();
    const ctx = this.getAudioContext();
    this.initMasterGain(ctx);

    this.activeSound = type;
    this.isPlaying = true;

    switch (type) {
      case 'rain':
        this.startRainSound(ctx);
        break;
      case 'whitenoise':
        this.startWhiteNoiseSound(ctx);
        break;
      case 'lofi':
        this.startLofiSound(ctx);
        break;
      case 'ocean':
        this.startOceanSound(ctx);
        break;
      case 'forest':
        this.startForestSound(ctx);
        break;
      case 'cafe':
        this.startCafeSound(ctx);
        break;
      default:
        this.startWhiteNoiseSound(ctx);
        break;
    }
  }

  // ----------------------------------------------------------------
  // 1. RAIN SYNTHESIZER
  // ----------------------------------------------------------------
  private startRainSound(ctx: AudioContext) {
    if (!this.masterGain) return;

    // Base continuous pink rain noise
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    // Filters for rain body
    const lowPass = ctx.createBiquadFilter();
    lowPass.type = 'lowpass';
    lowPass.frequency.setValueAtTime(1400, ctx.currentTime);

    const highPass = ctx.createBiquadFilter();
    highPass.type = 'highpass';
    highPass.frequency.setValueAtTime(200, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.7, ctx.currentTime);

    noiseSource.connect(lowPass);
    lowPass.connect(highPass);
    highPass.connect(rainGain);
    rainGain.connect(this.masterGain);

    noiseSource.start();
    this.activeNodes.push(noiseSource, lowPass, highPass, rainGain);

    // Add intermittent droplet patters
    const dropInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.masterGain) return;
      try {
        const dropOsc = ctx.createOscillator();
        const dropGain = ctx.createGain();
        const freq = 450 + Math.random() * 950;
        dropOsc.type = 'sine';
        dropOsc.frequency.setValueAtTime(freq, ctx.currentTime);
        dropOsc.frequency.exponentialRampToValueAtTime(freq * 0.4, ctx.currentTime + 0.08);

        dropGain.gain.setValueAtTime(0.06 * Math.random(), ctx.currentTime);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);

        dropOsc.connect(dropGain);
        dropGain.connect(this.masterGain);

        dropOsc.start(ctx.currentTime);
        dropOsc.stop(ctx.currentTime + 0.09);
      } catch (e) {
        // ignore drop errors
      }
    }, 180);

    this.activeIntervals.push(dropInterval);
  }

  // ----------------------------------------------------------------
  // 2. WHITE / PINK NOISE SYNTHESIZER
  // ----------------------------------------------------------------
  private startWhiteNoiseSound(ctx: AudioContext) {
    if (!this.masterGain) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Warm pink-balanced white noise
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Gain compensation
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.65, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseSource.start();
    this.activeNodes.push(noiseSource, filter, gain);
  }

  // ----------------------------------------------------------------
  // 3. LO-FI BEATS & CHILL-HOP SYNTHESIZER
  // ----------------------------------------------------------------
  private startLofiSound(ctx: AudioContext) {
    if (!this.masterGain) return;

    // 1. Vinyl crackle background generator
    const crackleBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const crackleData = crackleBuffer.getChannelData(0);
    for (let i = 0; i < crackleBuffer.length; i++) {
      if (Math.random() < 0.0025) {
        crackleData[i] = (Math.random() * 2 - 1) * 0.15;
      } else {
        crackleData[i] = (Math.random() * 2 - 1) * 0.005;
      }
    }
    const crackleSource = ctx.createBufferSource();
    crackleSource.buffer = crackleBuffer;
    crackleSource.loop = true;

    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = 'highpass';
    crackleFilter.frequency.setValueAtTime(1500, ctx.currentTime);

    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.18, ctx.currentTime);

    crackleSource.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(this.masterGain);
    crackleSource.start();
    this.activeNodes.push(crackleSource, crackleFilter, crackleGain);

    // 2. Lo-fi chord progressions (Dm9, G13, Cmaj9, Am7)
    const chords = [
      [146.83, 174.61, 220.00, 261.63, 329.63], // Dm9
      [196.00, 246.94, 293.66, 329.63, 440.00], // G13
      [130.81, 164.81, 196.00, 246.94, 293.66], // Cmaj9
      [110.00, 164.81, 220.00, 261.63, 329.63]  // Am7
    ];

    let chordIndex = 0;
    let stepCount = 0;

    const playChord = (frequencies: number[], startTime: number, duration: number) => {
      if (!this.masterGain || !this.isPlaying) return;

      frequencies.forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        // Warm Rhodes/Electric Piano tone: Triangle with soft LPF
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq + (Math.random() * 0.4 - 0.2), startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, startTime);
        filter.frequency.exponentialRampToValueAtTime(320, startTime + duration);

        // Soft ADSR envelope
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.04, startTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(startTime);
        osc.stop(startTime + duration);
      });
    };

    // Soft lo-fi kick drum
    const playKick = (startTime: number) => {
      if (!this.masterGain || !this.isPlaying) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.frequency.setValueAtTime(110, startTime);
      osc.frequency.exponentialRampToValueAtTime(35, startTime + 0.18);

      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + 0.22);
    };

    // Soft lo-fi brush snare
    const playSnare = (startTime: number) => {
      if (!this.masterGain || !this.isPlaying) return;
      const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.15), ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseBuffer.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.03));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.07, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noise.start(startTime);
      noise.stop(startTime + 0.14);
    };

    // Initial chord trigger
    playChord(chords[0], ctx.currentTime + 0.05, 3.8);

    // 76 BPM beat loop interval (~789ms per beat, 394ms per 8th note)
    const beatInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.masterGain) return;

      const now = ctx.currentTime;
      const beat = stepCount % 8; // 8-step bar

      // Chords every 8 steps (every full bar)
      if (beat === 0) {
        chordIndex = (chordIndex + 1) % chords.length;
        playChord(chords[chordIndex], now, 3.8);
      }

      // Kick on step 0 and step 5
      if (beat === 0 || beat === 5) {
        playKick(now);
      }

      // Snare on step 2 and step 6
      if (beat === 2 || beat === 6) {
        playSnare(now);
      }

      stepCount++;
    }, 420);

    this.activeIntervals.push(beatInterval);
  }

  // ----------------------------------------------------------------
  // 4. OCEAN WAVES SYNTHESIZER
  // ----------------------------------------------------------------
  private startOceanSound(ctx: AudioContext) {
    if (!this.masterGain) return;

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, ctx.currentTime);

    const waveGain = ctx.createGain();
    waveGain.gain.setValueAtTime(0.2, ctx.currentTime);

    // LFO for wave swelling cycle
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8 second wave cycle

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(280, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noiseSource.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(this.masterGain);

    noiseSource.start();
    lfo.start();
    this.activeNodes.push(noiseSource, filter, waveGain, lfo, lfoGain);
  }

  // ----------------------------------------------------------------
  // 5. FOREST BIRDS & BREEZE SYNTHESIZER
  // ----------------------------------------------------------------
  private startForestSound(ctx: AudioContext) {
    if (!this.masterGain) return;

    // Wind breeze
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);
    filter.Q.setValueAtTime(2.0, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.18, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.masterGain);
    noiseSource.start();
    this.activeNodes.push(noiseSource, filter, windGain);

    // Bird chirps interval
    const birdInterval = window.setInterval(() => {
      if (!this.isPlaying || !this.masterGain) return;
      try {
        const now = ctx.currentTime;
        const birdOsc = ctx.createOscillator();
        const birdGain = ctx.createGain();

        birdOsc.type = 'sine';
        const baseFreq = 2200 + Math.random() * 800;
        birdOsc.frequency.setValueAtTime(baseFreq, now);
        birdOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.06);
        birdOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.12);

        birdGain.gain.setValueAtTime(0, now);
        birdGain.gain.linearRampToValueAtTime(0.04, now + 0.02);
        birdGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        birdOsc.connect(birdGain);
        birdGain.connect(this.masterGain);

        birdOsc.start(now);
        birdOsc.stop(now + 0.16);
      } catch (e) {
        // ignore
      }
    }, 1800);

    this.activeIntervals.push(birdInterval);
  }

  // ----------------------------------------------------------------
  // 6. CAFE AMBIENCE SYNTHESIZER
  // ----------------------------------------------------------------
  private startCafeSound(ctx: AudioContext) {
    if (!this.masterGain) return;

    // Low murmur chatter filter
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, ctx.currentTime);
    filter.Q.setValueAtTime(1.5, ctx.currentTime);

    const cafeGain = ctx.createGain();
    cafeGain.gain.setValueAtTime(0.25, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(cafeGain);
    cafeGain.connect(this.masterGain);
    noiseSource.start();
    this.activeNodes.push(noiseSource, filter, cafeGain);
  }
}

export const ambientAudioService = new AmbientAudioEngine();

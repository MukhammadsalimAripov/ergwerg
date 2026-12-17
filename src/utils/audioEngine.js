// Pure Web Audio API polyphonic music synthesizer + local HTMLAudioElement manager.
// Plays pleasant musical arrangements for built-in tracks and real MP3/WAV files for uploads.

class MusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.audioEl = null;

    this.currentTrack = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.volume = 0.72;
    this.muted = false;

    this.stepTimer = null;
    this.tickTimer = null;
    this.lastTickAt = 0;
    this.stepIndex = 0;

    this.onTimeUpdate = null;
    this.onEnded = null;
  }

  ensureAudioContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  ensureAudioElement() {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'metadata';
      this.audioEl.addEventListener('timeupdate', () => {
        if (this.currentTrack?.audioUrl && this.onTimeUpdate) {
          this.currentTime = this.audioEl.currentTime || 0;
          this.onTimeUpdate(this.currentTime);
        }
      });
      this.audioEl.addEventListener('ended', () => {
        if (this.currentTrack?.audioUrl && this.onEnded) {
          this.onEnded();
        }
      });
    }
    this.audioEl.volume = this.muted ? 0 : this.volume;
    return this.audioEl;
  }

  setCallbacks({ onTimeUpdate, onEnded }) {
    this.onTimeUpdate = onTimeUpdate;
    this.onEnded = onEnded;
  }

  setVolume(vol, muted = this.muted) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = muted;
    const effective = this.muted ? 0 : this.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.03);
    }
    if (this.audioEl) {
      this.audioEl.volume = effective;
    }
  }

  stopSynthLoops() {
    if (this.stepTimer) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  loadTrack(track, autoPlay = true) {
    const isSameTrack = this.currentTrack?.id === track.id;
    if (!isSameTrack) {
      this.pause();
      this.currentTime = 0;
      this.stepIndex = 0;
      this.currentTrack = track;

      if (track.audioUrl) {
        const el = this.ensureAudioElement();
        el.src = track.audioUrl;
        el.currentTime = 0;
      } else if (this.audioEl) {
        this.audioEl.pause();
      }
    }

    if (autoPlay) {
      this.play();
    }
  }

  play() {
    if (!this.currentTrack) return;
    this.isPlaying = true;

    if (this.currentTrack.audioUrl) {
      this.stopSynthLoops();
      const el = this.ensureAudioElement();
      el.play().catch(() => {});
      return;
    }

    this.ensureAudioContext();
    this.startSynthLoop();
  }

  pause() {
    this.isPlaying = false;
    this.stopSynthLoops();
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  seek(seconds) {
    if (!this.currentTrack) return;
    const clamped = Math.max(0, Math.min(this.currentTrack.duration || 0, seconds));
    this.currentTime = clamped;

    if (this.currentTrack.audioUrl && this.audioEl) {
      this.audioEl.currentTime = clamped;
    }
    if (this.onTimeUpdate) {
      this.onTimeUpdate(clamped);
    }
  }

  startSynthLoop() {
    this.stopSynthLoops();
    const track = this.currentTrack;
    if (!track || !track.synth) return;

    const bpm = track.bpm || 100;
    const stepMs = (60 / bpm / 2) * 1000; // eighth-note pulse

    // Play an immediate note so user gets instant feedback on click
    this.triggerSynthStep();

    this.stepTimer = setInterval(() => {
      if (!this.isPlaying) return;
      this.triggerSynthStep();
    }, stepMs);

    this.lastTickAt = performance.now();
    this.tickTimer = setInterval(() => {
      if (!this.isPlaying) return;
      const now = performance.now();
      const dt = (now - this.lastTickAt) / 1000;
      this.lastTickAt = now;
      this.currentTime += dt;

      if (this.currentTime >= (track.duration || 180)) {
        this.currentTime = track.duration || 180;
        this.onTimeUpdate?.(this.currentTime);
        this.pause();
        this.onEnded?.();
        return;
      }
      this.onTimeUpdate?.(this.currentTime);
    }, 180);
  }

  triggerSynthStep() {
    if (!this.ctx || !this.masterGain || !this.currentTrack?.synth) return;
    const { scale, chords, wave, padWave, kick } = this.currentTrack.synth;
    const now = this.ctx.currentTime;
    const step = this.stepIndex;
    this.stepIndex += 1;

    // Every 8 eighth-notes (1 bar), play a warm chord pad + sub bass
    if (step % 8 === 0) {
      const chordIdx = Math.floor(step / 8) % chords.length;
      const chord = chords[chordIdx];
      chord.forEach((freq) => {
        this.playTone(freq, 1.8, padWave || 'sine', 0.045, now, 0.14);
      });
      // Bass root an octave lower
      this.playTone(chord[0] / 2, 1.5, 'triangle', 0.11, now, 0.03);
    }

    // Melodic arpeggio / motif pattern
    const pattern = [0, 2, 4, 2, 5, 4, 3, 1];
    const noteDegree = pattern[step % pattern.length];
    if (step % 2 === 0 || step % 7 === 0) {
      const freq = scale[noteDegree % scale.length];
      const dur = step % 4 === 0 ? 0.42 : 0.24;
      this.playTone(freq, dur, wave || 'triangle', 0.065, now, 0.015);
    }

    // Subtle kick on beat 1 & 3 (steps 0 and 4)
    if (kick && step % 4 === 0) {
      this.playKick(now);
    }

    // Soft hi-hat shimmer on off-beats
    if (kick && step % 2 === 1) {
      this.playHat(now);
    }
  }

  playTone(freq, duration, type, peakGain, startTime, attack = 0.02) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'sawtooth' ? 1400 : 2400, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  playKick(startTime) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);

    gain.gain.setValueAtTime(0.18, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + 0.18);
  }

  playHat(startTime) {
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.025, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.04);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);

    noise.start(startTime);
  }
}

export const audioEngine = new MusicEngine();

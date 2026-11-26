/**
 * Lightweight Web Audio API ambient night-valley synth pad.
 * Starts muted, fades in/out smoothly on toggle, and muffles via a low-pass filter on hover.
 */
class AmbientValleyAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private muted = true;

  toggleMute(): boolean {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 1800;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      // Soft warm D-minor-9 ambient chord
      const freqs = [146.83, 220.0, 261.63, 329.63];
      for (const f of freqs) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = this.ctx.createGain();
        g.gain.value = 0.045;
        osc.connect(g);
        g.connect(this.filter);
        osc.start();
      }

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.45, now, 0.35);
    }
    return this.muted;
  }

  setMuffled(muffled: boolean) {
    if (!this.filter || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setTargetAtTime(muffled ? 260 : 1800, now, 0.25);
  }
}

export const valleyAudio = new AmbientValleyAudio();

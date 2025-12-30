export class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = false;
        this.masterVolume = 0.2;
    }

    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.enabled = true;
    }

    _playTone(freq, type, duration, vol = 1, slide = 0) {
        if (!this.enabled) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        if (slide !== 0) {
            osc.frequency.exponentialRampToValueAtTime(freq + slide, this.ctx.currentTime + duration);
        }

        gain.gain.setValueAtTime(vol * this.masterVolume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playJump() {
        this._playTone(150, 'square', 0.1, 1, 400);
    }

    playGem() {
        this._playTone(880, 'triangle', 0.1, 0.8, 200);
        setTimeout(() => this._playTone(1100, 'triangle', 0.15, 0.6), 50);
    }

    playStomp() {
        this._playTone(100, 'sawtooth', 0.2, 1, -50);
    }

    playHurt() {
        this._playTone(80, 'square', 0.4, 1, -40);
    }

    playBossHit() {
        this._playTone(60, 'sawtooth', 0.3, 1.2, 100);
    }

    playVictory() {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((note, i) => {
            setTimeout(() => this._playTone(note, 'square', 0.2, 0.8), i * 150);
        });
    }

    playFirework() {
        const noise = this.ctx.createBufferSource();
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        noise.buffer = buffer;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3 * this.masterVolume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

        noise.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
    }

    playPowerUp() {
        this._playTone(440, 'square', 0.1, 1, 100);
        setTimeout(() => this._playTone(554.37, 'square', 0.1, 1, 100), 100);
        setTimeout(() => this._playTone(659.25, 'square', 0.1, 1, 100), 200);
        setTimeout(() => this._playTone(880, 'square', 0.3, 1, 200), 300);
    }
}

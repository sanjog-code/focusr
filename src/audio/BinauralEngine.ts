import { AudioMaster, soundClick } from './AudioMaster';

export const BinauralEngine = {
    oscL: null as OscillatorNode | null,
    oscR: null as OscillatorNode | null,
    panL: null as StereoPannerNode | null,
    panR: null as StereoPannerNode | null,
    gain: null as GainNode | null,
    activeType: 'off',
    volume: 0.4,

    freqs: {
        alpha: 10,
        theta: 6,
        gamma: 40
    } as Record<string, number>,

    init(): void {
        const btns = document.querySelectorAll('[data-binaural]');
        btns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const type = (btn as HTMLElement).dataset.binaural;
                if (!type) return;
                this.setFrequency(type);
                btns.forEach(b => b.classList.toggle('active', b === btn));
                soundClick();
            });
        });
    },

    setVolume(vol: number): void {
        this.volume = Math.max(0, Math.min(1, vol));
        if (this.gain) {
            const ctx = AudioMaster.getCtx();
            if (ctx) {
                const target = Math.max(0.0001, this.volume * 0.15);
                this.gain.gain.setValueAtTime(Math.max(0.0001, this.gain.gain.value), ctx.currentTime);
                this.gain.gain.exponentialRampToValueAtTime(target, ctx.currentTime + 0.3);
            }
        }
    },

    setFrequency(type: string): void {
        if (this.activeType === type) {
            this.stop();
            this.activeType = 'off';
            return;
        }

        const beat = this.freqs[type];
        if (!beat) {
            this.stop();
            this.activeType = 'off';
            return;
        }

        this.stopImmediate();
        const ctx = AudioMaster.getCtx();
        if (!ctx) return;

        const base = 216; // Harmonic carrier frequency (432Hz subharmonic)
        const leftFreq = base;
        const rightFreq = base + beat;

        this.gain = ctx.createGain();
        const targetVol = Math.max(0.0001, this.volume * 0.15);
        this.gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        this.gain.gain.exponentialRampToValueAtTime(targetVol, ctx.currentTime + 1.5);

        this.oscL = ctx.createOscillator();
        this.oscR = ctx.createOscillator();
        this.oscL.type = 'sine';
        this.oscR.type = 'sine';
        this.oscL.frequency.setValueAtTime(leftFreq, ctx.currentTime);
        this.oscR.frequency.setValueAtTime(rightFreq, ctx.currentTime);

        if (ctx.createStereoPanner) {
            this.panL = ctx.createStereoPanner();
            this.panR = ctx.createStereoPanner();
            this.panL.pan.setValueAtTime(-1, ctx.currentTime);
            this.panR.pan.setValueAtTime(1, ctx.currentTime);

            this.oscL.connect(this.panL);
            this.panL.connect(this.gain);

            this.oscR.connect(this.panR);
            this.panR.connect(this.gain);
        } else {
            this.oscL.connect(this.gain);
            this.oscR.connect(this.gain);
        }

        this.gain.connect(ctx.destination);
        this.oscL.start();
        this.oscR.start();
        this.activeType = type;
    },

    stopImmediate(): void {
        try {
            if (this.oscL) { this.oscL.stop(); this.oscL.disconnect(); }
            if (this.oscR) { this.oscR.stop(); this.oscR.disconnect(); }
        } catch {}
        this.oscL = null;
        this.oscR = null;
        this.gain = null;
    },

    stop(): void {
        const curGain = this.gain;
        const curOscL = this.oscL;
        const curOscR = this.oscR;
        this.gain = null;
        this.oscL = null;
        this.oscR = null;
        this.activeType = 'off';

        if (curGain) {
            try {
                const ctx = AudioMaster.getCtx();
                if (ctx) {
                    const now = ctx.currentTime;
                    curGain.gain.setValueAtTime(Math.max(0.0001, curGain.gain.value), now);
                    curGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
                }
            } catch {}
        }
        setTimeout(() => {
            try {
                if (curOscL) { curOscL.stop(); curOscL.disconnect(); }
                if (curOscR) { curOscR.stop(); curOscR.disconnect(); }
            } catch {}
        }, 1550);
    }
};

if (typeof window !== 'undefined') {
    (window as any).BinauralEngine = BinauralEngine;
}

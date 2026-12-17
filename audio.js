function setupAudio() {
    const button = document.getElementById('toggleAudio');
    const slider = document.getElementById('volumeSlider');
    let ctx, master, enabled = false;

    function volume() {
        if (master) master.gain.setTargetAtTime(enabled ? Number(slider.value) : 0, ctx.currentTime, .06);
    }
    function start() {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        // Slight detuning gives the engine a slow, breathing pulse.
        for (const hz of [73.42, 73.58, 110, 146.83, 220.1]) {
            const voice = ctx.createOscillator();
            const level = ctx.createGain();
            voice.frequency.value = hz;
            level.gain.value = 4 / hz;
            voice.connect(level).connect(master);
            voice.start();
        }
    }
    slider.addEventListener('input', volume);
    button.setAttribute('aria-pressed', 'false');
    button.onclick = async () => {
        try {
            if (!ctx) start();
            await ctx.resume();
            enabled = !enabled;
            volume();
            button.textContent = enabled ? 'Sound on' : 'Sound off';
            button.setAttribute('aria-pressed', String(enabled));
        } catch {
            button.textContent = 'Sound unavailable';
            button.disabled = true;
        }
    };
    return function chime(phase) {
        if (!enabled) return;
        const notes = phase === 'rest' ? [660, 440] : [440, 554.37, 660];
        notes.forEach((hz, index) => {
            const t = ctx.currentTime + index * .19;
            const bell = ctx.createOscillator();
            const gain = ctx.createGain();
            bell.frequency.value = hz;
            gain.gain.setValueAtTime(0, t);
            gain.gain.linearRampToValueAtTime(.14, t + .025);
            gain.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
            bell.connect(gain).connect(master);
            bell.start(t);
            bell.stop(t + 1.7);
        });
    };
}

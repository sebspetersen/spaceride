// Keep task text in memory only. Save timing preferences on this device.
function setupConsole(actions) {
    const byId = id => document.getElementById(id);
    const fields = ['focus', 'rest', 'rounds'];
    const storageKey = 'spaceride.timings.v1';
    const presets = document.querySelectorAll('[data-time]');
    const form = byId('plan');
    const timings = () => Object.fromEntries(fields.map(key => [key, byId(key).valueAsNumber]));
    const write = (id, value) => {
        if (byId(id).textContent !== value) byId(id).textContent = value;
    };

    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
        for (const key of fields) {
            if (Number.isInteger(saved[key]) && saved[key] >= 1 && saved[key] <= +byId(key).max)
                byId(key).value = saved[key];
        }
    } catch { /* Storage may be disabled. */ }

    function preview() {
        const {focus, rest, rounds} = timings();
        presets.forEach(button => button.setAttribute('aria-pressed', button.dataset.time === [focus, rest].join(',')));
        if (!form.checkValidity()) {
            write('total', 'Check your flight times');
            write('arrival', '');
            return;
        }
        const duration = focus * rounds + rest * (rounds - 1);
        const arrival = new Date(Date.now() + duration * 60000);
        const time = arrival.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
        write('total', focus * rounds + ' min focus');
        write('arrival', 'Finish ' + time);
    }

    presets.forEach(button => button.onclick = () => {
        [byId('focus').value, byId('rest').value] = button.dataset.time.split(',');
        preview();
    });
    form.oninput = preview;
    preview();
    setInterval(() => { if (!byId('planner').hidden) preview(); }, 15000);
    form.onsubmit = event => {
        event.preventDefault();
        try { localStorage.setItem(storageKey, JSON.stringify(timings())); } catch {}
        actions.launch({...timings(), task:byId('task').value.trim()});
    };
    byId('pause').onclick = () => actions.pause();
    byId('skip').onclick = () => actions.skip();
    byId('return').onclick = () => actions.dock();

    byId('resume').onclick = () => actions.pause();
    let previous;
    return function render({phase, paused, remaining, round, rounds, task, fuel}) {
        const docked = phase === 'dock' || paused;
        const mode = paused ? 'paused' : phase;
        const done = phase === 'done';
        if (previous !== mode) {
            byId('planner').hidden = !docked;
            byId('hud').hidden = docked;
            byId('petToggle').hidden = docked || done;
            for (const id of ['pause', 'skip', 'clock', 'gauge']) byId(id).hidden = done;
            if (docked) preview();
            if (previous && (docked || previous === 'dock' || done)) {
                window.scrollTo(0, 0);
                byId(paused ? 'resume' : docked ? 'launch' : done ? 'return' : 'pause').focus({preventScroll:true});
            }
            previous = mode;
        }
        byId('resume').hidden = !paused;
        write('launch', paused ? 'Start new flight' : 'Undock & focus');
        if (paused) write('resume', 'Resume ' + (phase === 'rest' ? 'break' : 'focus') + ' · ' + Math.floor(remaining/60) + ':' + String(remaining%60).padStart(2,'0'));
        if (docked) return;
        const label = done ? 'Flight complete' : phase === 'rest' ? 'Break' : 'Focus';
        write('phase', label + (paused ? ' · Paused' : ''));
        write('round', 'Round ' + round + ' / ' + rounds);
        write('objective', task || (done ? 'Welcome back, pilot.' : ''));
        write('return', done ? 'Plan another flight' : 'Dock');
        if (done) return;
        const seconds = Math.max(0, Math.ceil(remaining));
        const pad = number => String(number).padStart(2, '0');
        write('clock', pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60));
        write('pause', paused ? 'Resume' : 'Pause');
        write('tip', phase === 'rest' ? 'Stretch & refuel' : 'Fuel');
        write('level', Math.round(fuel) + '%');
        byId('fuel').value = fuel;
    };
}

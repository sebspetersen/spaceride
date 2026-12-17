(() => {
    const timer = new MissionTimer();
    const scene = new SpaceVisualizer();
    const dock = document.getElementById('dock');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const chime = setupAudio();
    let launchTime = -Infinity, previous, lastFrame = 0, lastStation = -Infinity;
    const render = setupConsole({
        launch(settings) {
            timer.launch(settings, Date.now());
            launchTime = performance.now();
            refresh();
        },
        pause() { timer.pause(Date.now()); refresh(); },
        skip() { timer.skip(Date.now()); refresh(); },
        dock() { timer.dock(); refresh(); }
    });
    scene.petButton.onclick = () => scene.togglePet();

    function refresh() {
        const state = timer.tick(Date.now());
        if (state.phase !== previous?.phase || state.round !== previous?.round) {
            if (state.phase !== 'dock') chime(state.phase);
            if (state.phase === 'rest') scene.callRefuelShip();
            else if (!timer.active) scene.refuelShip = null;
            else if (scene.refuelShip) scene.refuelShip.state = 'departing';
            lastStation = -Infinity;
        }
        const mm = String(Math.floor(state.remaining / 60)).padStart(2, '0');
        const ss = String(state.remaining % 60).padStart(2, '0');
        const label = state.paused ? 'Paused' : state.phase === 'rest' ? 'Break' : 'Focus';
        const title = timer.active ? mm + ':' + ss + ' · ' + label + ' · Spaceride'
            : state.phase === 'done' ? 'Flight complete · Spaceride' : 'Spaceride · Pomodoro timer';
        if (document.title !== title) document.title = title;
        render(state);
        previous = state;
    }

    function frame(now) {
        const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - launchTime) / 1400));
        const atStation = !timer.active || progress < 1;
        dock.hidden = !atStation;
        scene.canvas.hidden = atStation;
        if (atStation) {
            if (now - lastStation >= (reduced.matches ? Infinity : 32)) {
                drawDock(dock, reduced.matches ? 0 : now / 1000, timer.active ? progress : 0);
                lastStation = now;
            }
        } else if (now - lastFrame >= 1000 / 60 - .5) {
            if (!timer.paused && !reduced.matches) scene.update(Math.min(100, now - lastFrame));
            scene.draw();
            lastFrame = now;
        }
        requestAnimationFrame(frame);
    }
    window.addEventListener('resize', () => { lastStation = -Infinity; });
    document.addEventListener('visibilitychange', refresh);
    refresh();
    setInterval(refresh, 250);
    requestAnimationFrame(frame);
})();

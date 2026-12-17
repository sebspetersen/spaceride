(() => {
    const timer = new MissionTimer();
    const scene = new SpaceVisualizer();
    const station = new Anchorage(scene);
    const radio = document.querySelector('#radio');
    const visitors = new Visitors(radio);
    function sizeRadio() {
        radio.width = innerWidth;
        radio.height = innerHeight;
    }
    sizeRadio();
    window.addEventListener('resize',sizeRadio);
    document.getElementById('sos').onclick = () => visitors.request();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const chime = setupAudio();
    let previous, lastFrame = 0;
    const render = setupConsole({
        launch(settings) {
            timer.launch(settings, Date.now());

            refresh();
        },
        pause() { timer.pause(Date.now()); refresh(); },
        skip() { timer.skip(Date.now()); refresh(); },
        dock() { timer.dock(); refresh(); }
    });
    scene.petButton.onclick = () => scene.togglePet();

    function refresh() {
        const state = timer.tick(Date.now());
        const changed = state.phase !== previous?.phase || state.round !== previous?.round;
        if (changed || state.paused !== previous?.paused) {
            if (changed && state.phase !== 'dock') chime(state.phase);
            if (state.phase === 'rest' && !state.paused) scene.callRefuelShip();
            else if (!timer.active) scene.refuelShip = null;
            else if (scene.refuelShip) scene.refuelShip.state = 'departing';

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
        const dt = Math.min(75,now-lastFrame);
        if (dt >= 15) {
            lastFrame = now;
            station.move(now,dt,!timer.active || timer.paused,reduced.matches);
            if (!reduced.matches) scene.update(dt);
            scene.draw();
            station.draw(reduced.matches ? 0 : now);
            visitors.ctx.clearRect(0,0,radio.width,radio.height);
            visitors.frame(now);
        }
        requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', refresh);
    refresh();
    setInterval(refresh, 250);
    requestAnimationFrame(frame);
})();

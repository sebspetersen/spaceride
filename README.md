# Spaceride

A Pomodoro timer that turns a work session into a flight from orbital station OS-07. Open index.html in a modern browser. No installation, build, account or network connection is required.

## Plan a flight

Enter an optional objective, choose a preset or enter your own minutes and rounds, then launch. Four 25-minute rounds with three 5-minute breaks take 115 minutes. The final focus round brings you home without an extra break.

- Watch the tab title for the countdown while working elsewhere. Fuel drains during focus and refills during breaks.
- Pause freezes the clock and calls the station into the moving starfield. Resume continues the current session. Start new flight replaces it with the displayed settings. Skip advances one phase. Dock ends the flight early.
- Press SOS at any time to summon a friendly visitor. Eight pilots share 40 transmissions in shuffled order. They also appear on their own every two to five minutes.
- Turn on sound for a synthesized engine and phase chimes. Use the pet button to invite a companion.
- The system reduced-motion setting disables launch and continuous movement.
- Timing preferences are saved locally when storage is available. The objective stays in memory. Reloading ends the current flight.

Background tabs may delay visuals and chimes. The clock catches up from its deadline when the browser runs again. Changing the system clock can affect timing.

## Development

Run `node --test` with Node.js 20 or later for the timer suite. Open index.html to check the interface at phone and desktop sizes. Try two short rounds, pause, skip into a break, then finish and return to the planner.

- timer.js handles the clock and fuel independently of rendering.
- mission.js connects the timer, display, audio and animation.
- console.js handles planner inputs, preferences and flight controls.
- station.js handles the station, docking motion and projection. script.js runs the original starfield, ship, obstacles, tanker and pet.
- visitors.js animates the radio encounters using dialogue from encounters.js.
- audio.js synthesizes the soundscape with Web Audio.

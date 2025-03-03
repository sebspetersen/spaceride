// Main game class
class SpaceVisualizer {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas to window size
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // Game properties
        this.spaceship = new Spaceship(100, this.canvas.height / 2, this.canvas);
        this.obstacles = [];
        this.obstacleTimer = 0;
        this.obstacleInterval = 100; // Frames between obstacle spawns
        this.stars = this.createStars(200);
        
        // Particle system for ship trail
        this.particles = [];
        
        // Audio setup
        this.volumeSlider = document.getElementById('volumeSlider');
        this.toggleAudioBtn = document.getElementById('toggleAudio');
        
        // Fuel system - adjusted for Pomodoro timing
        this.fuelLevel = 100;
        this.fuelDecreaseRate = 0.00139; // Depletes 100% in 20 minutes at 60fps
        this.refuelRate = 0.0056; // Refills 100% in 5 minutes at 60fps
        this.refuelShip = null;
        this.refuelState = 'none'; // none, called, approaching, refueling, departing
        this.refuelStartTime = 0; // When refueling began
        this.refuelTotalTime = 300; // 5 minutes in seconds
        
        // Create fuel UI elements
        this.createFuelUI();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Setup audio (will start on first user interaction)
        document.addEventListener('click', () => {
            if (!this.audioContext) {
                this.setupAmbientSound();
            }
        }, { once: true });
        
        // Start game loop
        this.lastTime = 0;
        this.animate(0);
        
        // Friendly ship encounter system
        this.friendlyShipTimer = 0;
        this.nextFriendlyShipTime = this.getRandomFriendlyShipTime();
        this.friendlyShip = null;
        this.greetingMessages = [
            "Hey there! Saw your ship and thought, 'Finally, someone else who didn't get lost!' Fly safe!",
            "Greetings, space pals! Your thrusters are glowing—did you polish them just for us?",
            "Whoa, another ship! You're not a mirage from too much cosmic dust, right?",
            "Hello! We're just cruising—your ship's so cool, we had to say hi before we vanish!",
            "Fancy seeing you here! Wanna trade space snacks before we jet off?",
            "Hey, nice hull! We're on a galaxy tour—mind if we snap a selfie with you?",
            "Greetings, fellow wanderers! You're the best surprise since we dodged that asteroid.",
            "Wow, your ship's sleek! Did it come with a manual, or are you just that good?",
            "Hello from across the stars! We're friendly—promise we won't abduct your robots.",
            "Caught your signal mid-flight—had to stop by and compliment your stellar vibe!",
            "Space is huge, but you've made it cozier. Catch you on the next orbit!",
            "Hey, your ship's lights are dazzling! Are you throwing a cosmic dance party?",
            "Greetings! We're explorers too—got any hot tips for dodging space traffic?",
            "Nice to meet you! No invasion here—just admiring your shiny ride.",
            "Whoa, another ship! You're not a space billboard advertising wormhole tours, are you?",
            "Hello! We come bearing good vibes—low on fuel, though, so we're off soon!",
            "Your ship's awesome! Did you design it, or is it standard issue for cool pilots?",
            "Hey, space friend! Your trajectory's so smooth, we're jealous—teach us?",
            "We're on a cosmic joyride—wanna sync up for a quick spin around that moon?",
            "Greetings! You're the first friendly face we've seen since the last galaxy!",
            "Nice ship! We're charting stars—seen any funky pulsars worth a detour?",
            "Hey, your exhaust trail's epic! It's like a comet decided to say hello.",
            "Hello! Just passing through—your ship's too cool not to give a shoutout.",
            "We're friendly, promise! Not here to snatch your cargo—just your compliments.",
            "Your ship's got swagger! Ever thought of leading a space parade?",
            "Greetings! We're racing a supernova—wanna join, or are you chilling here?",
            "Hey, space can be dull—thanks for making our flyby way more fun!",
            "We're on a stellar road trip—got any must-see nebulae to recommend?",
            "Hello! Your lights are blinking like a disco—can we join the party?",
            "Wow, your flight path's flawless! We're taking notes before we zoom off.",
            "We're spreading cheer across the cosmos—you're our latest VIP stop!",
            "Greetings! You shine brighter than that star over there—nice work!",
            "Hey, we're hunting the galaxy's best space tea—got any brewing secrets?",
            "Your ship's a masterpiece! Can we sketch it before we blast away?",
            "Hello! We're on a treasure hunt—seen any lost meteors floating around?",
            "We're friendly travelers—just checking you're not a space ninja in disguise!",
            "Hey, your ship's vibe is magnetic! Wanna form a fleet for a day?",
            "Greetings! We're logging weird space stuff—got any odd sightings to share?",
            "Nice to see you! We're taking a break from dodging debris—tough gig!",
            "Your ship's wake is hypnotic—like a cosmic wave saying 'hi' back.",
            "Hello! We're swinging by—got a quick space pun to trade before we go?",
            "We're on an adventure—you're the coolest discovery since that glowing cloud!",
            "Greetings, space ace! Your energy signal's off the charts—well done!",
            "Hey, we're seeking epic views—know a good spot to watch the stars?",
            "Your ship's glow lights up the void—thanks for making our day brighter!",
            "Hello! We're peaceful—don't tempt us with a race, though, we're too slow!",
            "We're beaming kindness your way—consider this a cosmic high-five!",
            "Your ship's style is unreal! Should we start a space fashion trend?",
            "Greetings! We're chasing life's mysteries—got a riddle for us before we fly?",
            "Hey, space is better with you in it—stay awesome till we meet again!"
        ];
        
        // Add space pet
        this.pet = null;
        this.createPetButton();
        
        // Add friendly ship test button
        this.createFriendlyShipTestButton();
    }
    
    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            // Adjust spaceship position if needed
            if (this.spaceship.y > this.canvas.height) {
                this.spaceship.y = this.canvas.height - 50;
            }
        });
        
        // Audio controls
        this.volumeSlider.addEventListener('input', () => {
            this.ambientSound.volume = this.volumeSlider.value;
        });
        
        this.toggleAudioBtn.addEventListener('click', () => {
            if (this.ambientSound.paused) {
                this.ambientSound.play();
                this.toggleAudioBtn.textContent = 'Mute';
            } else {
                this.ambientSound.pause();
                this.toggleAudioBtn.textContent = 'Play';
            }
        });
        
        // Start audio (needs user interaction first)
        document.addEventListener('click', () => {
            if (this.ambientSound.paused) {
                this.ambientSound.play();
            }
        }, { once: true });
    }
    
    createStars(count) {
        const stars = [];
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 3 + 1
            });
        }
        return stars;
    }
    
    spawnObstacle() {
        // Create a more diverse size distribution (from very small to very large)
        // Using a non-linear distribution to favor medium-small with occasional huge objects
        const sizeMultiplier = Math.random() * Math.random() * 3 + 0.3; // Creates a curve favoring smaller values
        const baseSize = Math.random() * 50 + 15;
        const size = baseSize * sizeMultiplier; // Range from ~5 to ~195
        
        const y = Math.random() * (this.canvas.height - size);
        
        // Choose which type of obstacle to spawn
        const obstacleType = Math.random();
        
        let obstacle;
        if (obstacleType < 0.35) {
            // Asteroid (35% chance)
            const asteroid = new Asteroid(this.canvas.width, y, size);
            // Occasionally make extra-detailed asteroids when they're larger
            if (size > 80) {
                asteroid.detailLevel = Math.min(12, Math.floor(size / 15));
                asteroid.craterCount = Math.floor(size / 10);
            }
            obstacle = asteroid;
        } else if (obstacleType < 0.55) {
            // Space debris (20% chance)
            const debris = new SpaceDebris(this.canvas.width, y, size * 0.9);
            // More variety in debris types for larger objects
            if (size > 100 && debris.debrisType !== 4) { // Not for space stations
                debris.fragmentCount = Math.floor(size / 15) + 2;
            }
            obstacle = debris;
        } else if (obstacleType < 0.70) {
            // Historic probes and rovers (15% chance)
            const probeDebris = new SpaceDebris(this.canvas.width, y, size);
            probeDebris.debrisType = 5; // Force it to be a probe/rover
            probeDebris.probeType = Math.floor(Math.random() * 3); // Random type
            obstacle = probeDebris;
        } else if (obstacleType < 0.85) {
            // Nebula clouds (15% chance) - dreamy and colorful!
            // Make nebulae larger on average for better visual impact
            const nebulaSize = size * (1.5 + Math.random());
            obstacle = new NebulaCloud(this.canvas.width, y, nebulaSize);
        } else if (obstacleType < 0.95) {
            // Alien artifacts (10% chance)
            const artifact = new AlienArtifact(this.canvas.width, y, size * 1.1);
            
            // Make larger artifacts more complex
            if (size > 70) {
                artifact.orbiterCount = Math.floor(Math.random() * 5) + 2;
                artifact.energyFieldMaxSize = size * (1.2 + Math.random() * 0.6);
            }
            
            // Very large artifacts have special properties
            if (size > 120) {
                artifact.pulseSpeed *= 1.5; // Faster pulsing
                artifact.hueShiftSpeed *= 2; // More dramatic color shifts
                artifact.hasOrbiter = true; // Guaranteed orbiters
            }
            
            obstacle = artifact;
        } else {
            // Black Hole Remnants (5% chance) - rarest of all!
            const blackHole = new BlackHoleRemnant(this.canvas.width, y, size * 1.5);
            obstacle = blackHole;
        }
        
        this.obstacles.push(obstacle);
    }
    
    update(deltaTime) {
        // Update stars
        this.stars.forEach(star => {
            star.x -= star.speed;
            if (star.x < 0) {
                star.x = this.canvas.width;
                star.y = Math.random() * this.canvas.height;
            }
        });
        
        // Spawn obstacles
        this.obstacleTimer++;
        if (this.obstacleTimer > this.obstacleInterval) {
            this.spawnObstacle();
            this.obstacleTimer = 0;
            // Make obstacles spawn more frequently as time goes on
            this.obstacleInterval = Math.max(40, this.obstacleInterval - 0.1);
        }
        
        // Update obstacles
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.update();
            return obstacle.x + obstacle.size > 0;
        });
        
        // Update spaceship (with obstacle avoidance)
        this.spaceship.update(this.obstacles);
        
        // Update particles
        this.updateParticles();
        
        // Update fuel system
        this.updateFuel();
        
        // Update refuel ship if present
        this.updateRefuelShip();
        
        // Update friendly ship encounters
        this.updateFriendlyShip(deltaTime);
        
        // Update pet if present
        if (this.pet) {
            this.pet.update();
        }
    }
    
    draw() {
        // Test if basic rendering works
        this.ctx.fillStyle = 'red';
        this.ctx.fillRect(0, 0, 100, 100);
        
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw stars
        this.ctx.fillStyle = '#FFF';
        this.stars.forEach(star => {
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // Draw particles
        this.drawParticles();
        
        // Draw obstacles
        this.obstacles.forEach(obstacle => obstacle.draw(this.ctx));
        
        // Draw spaceship
        this.spaceship.draw(this.ctx);
        
        // Draw refuel ship if present
        if (this.refuelShip) {
            this.refuelShip.draw(this.ctx);
        }
        
        // Draw friendly ship if present
        if (this.friendlyShip) {
            this.friendlyShip.draw(this.ctx);
        }
        
        // Draw pet if present
        if (this.pet) {
            this.pet.draw(this.ctx);
        }
    }
    
    animate(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update(deltaTime / 16.7); // Normalize to ~60fps
        this.draw();
        
        requestAnimationFrame(this.animate.bind(this));
    }
    
    setupAmbientSound() {
        // Create audio context
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = this.volumeSlider.value;
        this.masterGain.connect(this.audioContext.destination);
        
        // Create engine hum
        this.engineOscillator = this.audioContext.createOscillator();
        this.engineOscillator.type = 'sine';
        this.engineOscillator.frequency.value = 80; // Low frequency hum
        
        // Create modulator for the engine sound
        this.engineModulator = this.audioContext.createOscillator();
        this.engineModulator.type = 'sine';
        this.engineModulator.frequency.value = 0.2; // Slow modulation
        
        this.modulationGain = this.audioContext.createGain();
        this.modulationGain.gain.value = 5; // Modulation depth
        
        this.engineModulator.connect(this.modulationGain);
        this.modulationGain.connect(this.engineOscillator.frequency);
        
        // Connect engine to master
        this.engineGain = this.audioContext.createGain();
        this.engineGain.gain.value = 0.15;
        this.engineOscillator.connect(this.engineGain);
        this.engineGain.connect(this.masterGain);
        
        // Create background ambient pad
        this.padOscillator = this.audioContext.createOscillator();
        this.padOscillator.type = 'sine';
        this.padOscillator.frequency.value = 150;
        
        this.padGain = this.audioContext.createGain();
        this.padGain.gain.value = 0.05;
        this.padOscillator.connect(this.padGain);
        this.padGain.connect(this.masterGain);
        
        // Create a white noise generator for texture
        this.noiseNode = this.createNoiseGenerator();
        this.noiseGain = this.audioContext.createGain();
        this.noiseGain.gain.value = 0.01;
        this.noiseNode.connect(this.noiseGain);
        this.noiseGain.connect(this.masterGain);
        
        // Start the oscillators
        this.engineOscillator.start();
        this.engineModulator.start();
        this.padOscillator.start();
        this.noiseNode.start();
        
        // Update volume slider event
        this.volumeSlider.addEventListener('input', () => {
            this.masterGain.gain.value = this.volumeSlider.value;
        });
        
        // Update toggle button
        this.toggleAudioBtn.addEventListener('click', () => {
            if (this.audioContext.state === 'running') {
                this.audioContext.suspend();
                this.toggleAudioBtn.textContent = 'Play';
            } else {
                this.audioContext.resume();
                this.toggleAudioBtn.textContent = 'Mute';
            }
        });
    }
    
    createNoiseGenerator() {
        const bufferSize = this.audioContext.sampleRate * 2; // 2 seconds of noise
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = this.audioContext.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        
        return noise;
    }
    
    updateParticles() {
        // Generate new particles at the spaceship's position
        if (Math.random() < 0.3) {  // Don't generate too many particles
            const centerY = this.spaceship.y + this.spaceship.height / 2;
            
            // Create different types of particles
            // Engine exhaust particles
            this.particles.push({
                x: this.spaceship.x, 
                y: centerY + (Math.random() - 0.5) * 5,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 1 + 1,
                life: 60,  // Frames
                maxLife: 60,
                color: `hsl(${Math.random() * 30 + 20}, 100%, ${Math.random() * 20 + 70}%)`  // Orange/yellow
            });
            
            // Sometimes add blue ion trail particles
            if (Math.random() < 0.3) {
                this.particles.push({
                    x: this.spaceship.x + this.spaceship.width * 0.7, 
                    y: centerY + (Math.random() - 0.5) * 10,
                    size: Math.random() * 1.5 + 0.5,
                    speed: Math.random() * 0.8 + 0.2,
                    life: 40,
                    maxLife: 40,
                    color: `hsl(${Math.random() * 40 + 200}, 100%, 70%)`  // Blue
                });
            }
        }
        
        // Update existing particles
        this.particles = this.particles.filter(particle => {
            particle.x -= particle.speed;
            particle.life--;
            return particle.life > 0;
        });
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.life / particle.maxLife;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;
    }
    
    createFuelUI() {
        // Create container for fuel UI
        const fuelContainer = document.createElement('div');
        fuelContainer.className = 'fuel-container';
        fuelContainer.style.position = 'absolute';
        fuelContainer.style.top = '20px';
        fuelContainer.style.right = '20px';
        fuelContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        fuelContainer.style.padding = '10px';
        fuelContainer.style.borderRadius = '5px';
        fuelContainer.style.display = 'flex';
        fuelContainer.style.flexDirection = 'column';
        fuelContainer.style.alignItems = 'center';
        fuelContainer.style.gap = '10px';
        
        // Create fuel meter
        const fuelMeter = document.createElement('div');
        fuelMeter.className = 'fuel-meter';
        fuelMeter.style.width = '200px';
        fuelMeter.style.height = '20px';
        fuelMeter.style.border = '2px solid #5d8aa8';
        fuelMeter.style.borderRadius = '10px';
        fuelMeter.style.overflow = 'hidden';
        
        // Create fuel level indicator
        const fuelLevel = document.createElement('div');
        fuelLevel.className = 'fuel-level';
        fuelLevel.style.height = '100%';
        fuelLevel.style.width = '100%';
        fuelLevel.style.backgroundColor = '#5d8aa8';
        fuelLevel.style.transition = 'width 0.3s';
        
        // Create fuel text
        const fuelText = document.createElement('div');
        fuelText.className = 'fuel-text';
        fuelText.style.marginBottom = '5px';
        fuelText.style.color = 'white';
        fuelText.textContent = 'Fuel: 100%';
        
        // Create refuel button
        const refuelButton = document.createElement('button');
        refuelButton.className = 'refuel-button';
        refuelButton.textContent = 'Call Refuel Ship';
        refuelButton.style.padding = '8px 15px';
        refuelButton.style.backgroundColor = '#5d8aa8';
        refuelButton.style.border = 'none';
        refuelButton.style.borderRadius = '3px';
        refuelButton.style.color = 'white';
        refuelButton.style.cursor = 'pointer';
        
        // Add hover effect
        refuelButton.style.transition = 'background-color 0.3s';
        refuelButton.addEventListener('mouseenter', () => {
            refuelButton.style.backgroundColor = '#4a7a9d';
        });
        refuelButton.addEventListener('mouseleave', () => {
            refuelButton.style.backgroundColor = '#5d8aa8';
        });
        
        // Add click event
        refuelButton.addEventListener('click', () => {
            if (this.refuelState === 'none' && this.fuelLevel < 100) {
                this.callRefuelShip();
                refuelButton.disabled = true;
                refuelButton.style.opacity = '0.5';
                refuelButton.style.cursor = 'not-allowed';
            }
        });
        
        // Create timer display (initially hidden)
        const timerDisplay = document.createElement('div');
        timerDisplay.className = 'timer-display';
        timerDisplay.style.fontSize = '24px';
        timerDisplay.style.fontFamily = 'monospace';
        timerDisplay.style.color = '#5d8aa8';
        timerDisplay.style.marginTop = '5px';
        timerDisplay.style.display = 'none';
        timerDisplay.textContent = '05:00';
        
        // Create timer label
        const timerLabel = document.createElement('div');
        timerLabel.className = 'timer-label';
        timerLabel.style.fontSize = '14px';
        timerLabel.style.marginTop = '3px';
        timerLabel.style.color = '#aaa';
        timerLabel.style.display = 'none';
        timerLabel.textContent = 'REFUELING IN PROGRESS';
        
        // Additional info about tank duration
        const tankInfoText = document.createElement('div');
        tankInfoText.className = 'tank-info';
        tankInfoText.style.fontSize = '12px';
        tankInfoText.style.marginTop = '5px';
        tankInfoText.style.color = '#aaa';
        tankInfoText.textContent = 'Full tank: 20 min | Refuel rate: 1% per second';
        
        // Additional Pomodoro hint
        const pomodoroHint = document.createElement('div');
        pomodoroHint.className = 'pomodoro-hint';
        pomodoroHint.style.fontSize = '11px';
        pomodoroHint.style.marginTop = '3px';
        pomodoroHint.style.color = '#888';
        pomodoroHint.textContent = 'Use as a 20/5 Pomodoro timer';
        
        // Add a low fuel warning indicator
        const lowFuelWarning = document.createElement('div');
        lowFuelWarning.className = 'low-fuel-warning';
        lowFuelWarning.style.color = 'red';
        lowFuelWarning.style.fontWeight = 'bold';
        lowFuelWarning.style.display = 'none';
        lowFuelWarning.style.fontSize = '14px';
        lowFuelWarning.style.marginTop = '5px';
        lowFuelWarning.textContent = 'LOW FUEL WARNING';
        
        // Build the UI hierarchy
        fuelMeter.appendChild(fuelLevel);
        fuelContainer.appendChild(fuelText);
        fuelContainer.appendChild(fuelMeter);
        fuelContainer.appendChild(refuelButton);
        fuelContainer.appendChild(timerDisplay);
        fuelContainer.appendChild(timerLabel);
        fuelContainer.appendChild(tankInfoText);
        fuelContainer.appendChild(pomodoroHint);
        fuelContainer.appendChild(lowFuelWarning);
        
        // Store references for updates
        this.fuelLevelElement = fuelLevel;
        this.fuelTextElement = fuelText;
        this.refuelButton = refuelButton;
        this.timerDisplay = timerDisplay;
        this.timerLabel = timerLabel;
        this.lowFuelWarning = lowFuelWarning;
        
        // Add to document
        document.body.appendChild(fuelContainer);
    }
    
    updateFuel() {
        const previousFuelLevel = this.fuelLevel;
        
        // Decrease fuel over time
        if (this.fuelLevel > 0 && this.refuelState !== 'refueling') {
            this.fuelLevel = Math.max(0, this.fuelLevel - this.fuelDecreaseRate);
            
            // Check if fuel just reached zero
            if (previousFuelLevel > 0 && this.fuelLevel === 0) {
                this.spaceship.outOfFuel = true;
                this.showNotification('Warning: Fuel Depleted!');
            }
        }
        
        // Refuel when tanker is connected
        if (this.refuelState === 'refueling') {
            // If just started refueling, record the start time and calculate needed duration
            if (this.refuelStartTime === 0) {
                this.refuelStartTime = Date.now();
                
                // Calculate how many seconds are needed to refuel (1% per second)
                const fuelNeeded = 100 - this.fuelLevel;
                this.refuelTotalTime = Math.ceil(fuelNeeded); // 1 second per 1% of fuel
                
                // Update timing display with the calculated time
                const minutes = Math.floor(this.refuelTotalTime / 60);
                const seconds = this.refuelTotalTime % 60;
                this.timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                
                // Show timer elements
                this.timerDisplay.style.display = 'block';
                this.timerLabel.style.display = 'block';
                // Disable button during refueling
                this.refuelButton.disabled = true;
                this.refuelButton.style.opacity = '0.5';
                this.refuelButton.style.cursor = 'not-allowed';
                
                // Reset the out of fuel state
                this.spaceship.outOfFuel = false;
            }
            
            // Calculate elapsed refueling time
            const elapsedSeconds = (Date.now() - this.refuelStartTime) / 1000; // Fractional seconds for smoother filling
            const remainingSeconds = Math.max(0, this.refuelTotalTime - Math.floor(elapsedSeconds));
            
            // Update timer display for whole seconds
            const minutes = Math.floor(remainingSeconds / 60);
            const seconds = remainingSeconds % 60;
            this.timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            // Update fuel level based on 1% per second
            // Starting level plus elapsed percentage
            const startingFuel = this.fuelLevel;
            const targetFuel = 100;
            
            // Apply constant 1% per second rate (capping at 100%)
            this.fuelLevel = Math.min(100, startingFuel + elapsedSeconds);
            
            // Only complete refueling after the full duration
            if (elapsedSeconds >= this.refuelTotalTime) {
                this.fuelLevel = 100;
                this.refuelState = 'departing';
                this.refuelShip.state = 'departing';
                this.refuelStartTime = 0;
                
                // Hide timer elements
                this.timerDisplay.style.display = 'none';
                this.timerLabel.style.display = 'none';
                
                // Show notification
                this.showNotification('Refueling Complete!');
            }
        }
        
        // Update UI
        this.fuelLevelElement.style.width = `${this.fuelLevel}%`;
        this.fuelTextElement.textContent = `Fuel: ${Math.round(this.fuelLevel)}%`;
        
        // Change color of fuel gauge when low
        if (this.fuelLevel < 20) {
            this.fuelLevelElement.style.backgroundColor = 'rgba(255, 50, 50, 0.8)';
        } else if (this.fuelLevel < 50) {
            this.fuelLevelElement.style.backgroundColor = 'rgba(255, 200, 50, 0.8)';
        } else {
            this.fuelLevelElement.style.backgroundColor = '#5d8aa8';
        }
        
        // Enable button when needed
        if (this.refuelState === 'none' && this.fuelLevel < 90 && this.refuelButton.disabled) {
            this.refuelButton.disabled = false;
            this.refuelButton.style.opacity = '1';
            this.refuelButton.style.cursor = 'pointer';
        }
        
        // Show/hide low fuel warning
        if (this.fuelLevel < 10) {
            this.lowFuelWarning.style.display = 'block';
            // Make it blink
            this.lowFuelWarning.style.visibility = Math.floor(Date.now() / 500) % 2 === 0 ? 'visible' : 'hidden';
        } else {
            this.lowFuelWarning.style.display = 'none';
        }
    }
    
    callRefuelShip() {
        this.refuelState = 'called';
        this.refuelStartTime = 0; // Reset timer
        
        // Create refuel ship off-screen to the left
        const shipY = this.spaceship.y - 50; // Position it above the player ship
        this.refuelShip = new RefuelShip(-300, shipY, this.canvas, this.spaceship);
        
        // Show message
        this.showNotification('Refuel Ship Called');
    }
    
    updateRefuelShip() {
        if (!this.refuelShip) return;
        
        this.refuelShip.update();
        
        // Check state transitions
        switch (this.refuelShip.state) {
            case 'approaching':
                if (this.refuelShip.hasReachedPlayer()) {
                    this.refuelShip.state = 'refueling';
                    this.refuelState = 'refueling';
                }
                break;
                
            case 'departing':
                if (this.refuelShip.x > this.canvas.width + 100) {
                    this.refuelShip = null;
                    this.refuelState = 'none';
                }
                break;
        }
    }
    
    // Add a notification method to show completion alert
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.position = 'absolute';
        notification.style.top = '20px';
        notification.style.left = '50%';
        notification.style.transform = 'translateX(-50%)';
        notification.style.backgroundColor = 'rgba(93, 138, 168, 0.9)';
        notification.style.color = 'white';
        notification.style.padding = '10px 20px';
        notification.style.borderRadius = '5px';
        notification.style.fontFamily = 'Arial, sans-serif';
        notification.style.zIndex = '1000';
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s';
        
        document.body.appendChild(notification);
        
        // Fade in
        setTimeout(() => {
            notification.style.opacity = '1';
        }, 10);
        
        // Fade out and remove
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 500);
        }, 3000);
    }
    
    // Add this method to SpaceVisualizer to get a random time between 1-10 minutes
    getRandomFriendlyShipTime() {
        // Return a value between 60 and 600 seconds (1-10 minutes)
        return Math.floor(Math.random() * 540) + 60;
    }
    
    // Add this method to update friendly ships
    updateFriendlyShip(deltaTime) {
        // If no friendly ship is active, check if it's time to spawn one
        if (!this.friendlyShip) {
            this.friendlyShipTimer += deltaTime / 1000; // Convert milliseconds to seconds
            
            if (this.friendlyShipTimer >= this.nextFriendlyShipTime) {
                // Time to spawn a friendly ship!
                this.spawnFriendlyShip();
                this.friendlyShipTimer = 0;
                this.nextFriendlyShipTime = this.getRandomFriendlyShipTime();
                console.log("Spawned friendly ship naturally, next in " + this.nextFriendlyShipTime + " seconds");
            }
        } else {
            // Update existing friendly ship
            this.friendlyShip.update(this.spaceship);
            
            // Check if it's time for the ship to leave
            if (this.friendlyShip.state === 'departed' && this.friendlyShip.x > this.canvas.width + 200) {
                this.friendlyShip = null;
            }
        }
    }
    
    // Add this method to spawn a friendly ship
    spawnFriendlyShip() {
        const shipY = this.spaceship.y - Math.random() * 100 + 50; // Random position near player
        const message = this.greetingMessages[Math.floor(Math.random() * this.greetingMessages.length)];
        this.friendlyShip = new FriendlyShip(-200, shipY, this.canvas, message);
    }
    
    // Create pet toggle button
    createPetButton() {
        const petBtn = document.createElement('button');
        petBtn.textContent = '🐾 Get Pet';
        petBtn.className = 'game-button pet-button';
        petBtn.style.position = 'absolute';
        petBtn.style.bottom = '20px'; // Changed from top to bottom
        petBtn.style.right = '20px';
        petBtn.style.padding = '8px 12px';
        petBtn.style.background = 'rgba(60, 60, 80, 0.7)';
        petBtn.style.color = 'white';
        petBtn.style.border = '2px solid rgba(100, 180, 255, 0.8)';
        petBtn.style.borderRadius = '8px';
        petBtn.style.cursor = 'pointer';
        petBtn.style.fontSize = '16px';
        petBtn.style.boxShadow = '0 0 10px rgba(100, 180, 255, 0.4)';
        
        petBtn.addEventListener('mouseenter', () => {
            petBtn.style.background = 'rgba(80, 80, 110, 0.8)';
        });
        
        petBtn.addEventListener('mouseleave', () => {
            petBtn.style.background = 'rgba(60, 60, 80, 0.7)';
        });
        
        petBtn.addEventListener('click', () => {
            this.togglePet();
        });
        
        document.body.appendChild(petBtn);
        this.petButton = petBtn;
    }
    
    // Toggle pet on/off
    togglePet() {
        if (!this.pet) {
            // Create a new pet
            this.pet = new SpacePet(this.spaceship);
            this.petButton.textContent = '🐾 Remove Pet';
            
            // Add a welcome emote to the pet
            this.pet.emote = '❤️';
            this.pet.emoteTimer = 0;
        } else {
            // Remove current pet
            if (this.pet.active) {
                // First make it say goodbye
                this.pet.emote = '👋';
                this.pet.emoteTimer = 0;
                
                // Then remove after a delay
                setTimeout(() => {
                    this.pet = null;
                    this.petButton.textContent = '🐾 Get Pet';
                }, 1500);
            } else {
                this.pet = null;
                this.petButton.textContent = '🐾 Get Pet';
            }
        }
    }
    
    // Add this method to SpaceVisualizer
    createFriendlyShipTestButton() {
        const testBtn = document.createElement('button');
        testBtn.textContent = '👋 Test Friendly Ship';
        testBtn.className = 'game-button test-friendly-button';
        testBtn.style.position = 'absolute';
        testBtn.style.bottom = '70px'; // Position above the pet button
        testBtn.style.right = '20px';
        testBtn.style.padding = '8px 12px';
        testBtn.style.background = 'rgba(60, 80, 100, 0.7)';
        testBtn.style.color = 'white';
        testBtn.style.border = '2px solid rgba(100, 180, 255, 0.8)';
        testBtn.style.borderRadius = '8px';
        testBtn.style.cursor = 'pointer';
        testBtn.style.fontSize = '16px';
        testBtn.style.boxShadow = '0 0 10px rgba(100, 180, 255, 0.4)';
        
        testBtn.addEventListener('mouseenter', () => {
            testBtn.style.background = 'rgba(80, 100, 130, 0.8)';
        });
        
        testBtn.addEventListener('mouseleave', () => {
            testBtn.style.background = 'rgba(60, 80, 100, 0.7)';
        });
        
        testBtn.addEventListener('click', () => {
            // Force spawn a friendly ship
            this.spawnFriendlyShip();
        });
        
        document.body.appendChild(testBtn);
    }
}

// Spaceship class
class Spaceship {
    constructor(x, y, canvas) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 30;
        this.canvas = canvas;
        this.speed = 4;
        this.targetY = y;
        
        // Create spaceship image from data URL
        this.image = new Image();
        this.image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 120 60">
            <!-- Ship body -->
            <path d="M 20,30 L 40,10 L 90,10 L 110,30 L 90,50 L 40,50 Z" fill="#B0C4DE" stroke="#506070" />
            <!-- Cockpit -->
            <ellipse cx="80" cy="30" rx="20" ry="12" fill="#4682B4" />
            <!-- Window highlight -->
            <ellipse cx="75" cy="25" rx="10" ry="5" fill="rgba(255,255,255,0.3)" />
            <!-- Wings -->
            <path d="M 50,10 L 70,0 L 90,10" fill="#708090" />
            <path d="M 50,50 L 70,60 L 90,50" fill="#708090" />
            <!-- Engine -->
            <rect x="10" y="20" width="10" height="20" fill="#707070" rx="2" />
        </svg>
        `);
        this.imageLoaded = false;
        this.image.onload = () => {
            this.imageLoaded = true;
        };
        
        // Thruster animation properties
        this.thrusterFlicker = 0;
        
        // Fallback colors
        this.metalColor = '#B0C4DE';
        this.windowColor = '#4682B4';
        this.thrusterColor = '#FFA500';
        
        // Add time property for natural oscillation
        this.time = 0;
        this.oscillationSpeed = 0.02;
        this.oscillationAmount = 0.3; // Very subtle movement
        
        // Add out of fuel state
        this.outOfFuel = false;
        this.rotationWhenOutOfFuel = 0;
        this.slowdownFactor = 1.0; // Will decrease when out of fuel
    }
    
    update(obstacles) {
        // If out of fuel, spin slowly and decrease speed
        if (this.outOfFuel) {
            // Existing out-of-fuel code...
            return;
        } else {
            // Reset rotation and slowdown when fuel is available
            this.rotationWhenOutOfFuel = 0;
            this.slowdownFactor = 1.0;
        }
        
        // Track time for oscillation
        this.time += this.oscillationSpeed;
        
        // Apply gravitational forces from black holes
        let gravitationalForce = { x: 0, y: 0 };
        
        // Track any active nebula effects
        let activeNebulaEffect = null;
        
        obstacles.forEach(obstacle => {
            if (obstacle instanceof BlackHoleRemnant) {
                const force = obstacle.applyGravitationalForce(this);
                gravitationalForce.x += force.x;
                gravitationalForce.y += force.y;
            } else if (obstacle instanceof NebulaCloud) {
                // Check if we're inside a nebula and get effects
                const effect = obstacle.applyNebulaEffect(this);
                if (effect) {
                    activeNebulaEffect = effect;
                }
            }
        });
        
        // Apply the gravitational force to the ship's movement
        this.y += gravitationalForce.y * 5; // Amplify the effect for visibility
        
        // Apply nebula effects if active
        if (activeNebulaEffect) {
            // Modify ship controls based on nebula effect
            this.controlSensitivity = this.baseControlSensitivity * activeNebulaEffect.controlModifier;
            this.maxVelocity = this.baseMaxVelocity * activeNebulaEffect.speedModifier;
            
            // Apply visual effects (handled in draw)
            this.activeVisualEffect = activeNebulaEffect.visualEffect;
            this.effectIntensity = Math.min(1, (this.effectIntensity || 0) + 0.05); // Fade in effect
        } else {
            // Reset to normal if not in nebula
            this.controlSensitivity = this.baseControlSensitivity;
            this.maxVelocity = this.baseMaxVelocity;
            
            // Fade out any active effect
            if (this.effectIntensity > 0) {
                this.effectIntensity -= 0.05;
                if (this.effectIntensity <= 0) {
                    this.activeVisualEffect = null;
                    this.effectIntensity = 0;
                }
            }
        }
        
        // Normal movement code continues here
        // Track previous position for calculating velocity
        this.previousY = this.y;
        
        // Simple obstacle avoidance logic with smoother, more realistic movement
        const nearestObstacle = this.findNearestObstacle(obstacles);
        
        // Current center point of ship
        const shipCenter = this.y + this.height / 2;
        
        // Default to a gentle oscillating movement when no obstacles
        if (!nearestObstacle) {
            // Natural oscillation using sine wave
            const screenCenter = this.canvas.height / 2;
            
            // Only use natural movement if no immediate threats
            if (!this.isObstacleAhead(obstacles, 300)) {
                // Combine very gradual return to center with gentle oscillation
                const oscillation = Math.sin(this.time) * (this.canvas.height * 0.05); // 5% of screen height
                this.targetY = screenCenter + oscillation;
                
                // Make the transition to this target extremely gradual
                this.targetY = shipCenter * 0.98 + this.targetY * 0.02;
            }
        } else {
            // Calculate if we need to move up or down
            const obstacleCenter = nearestObstacle.y + nearestObstacle.size / 2;
            
            // Distance to the obstacle
            const distance = nearestObstacle.x - (this.x + this.width);
            
            // If obstacle is ahead and close enough to care about
            if (distance < 300 && distance > 0) {
                // Calculate avoidance intensity based on distance
                // Closer obstacles require more rapid avoidance
                // Increase the minimum intensity to ensure ship can avoid obstacles
                const avoidanceIntensity = Math.min(0.6, 150 / Math.max(50, distance)); // Increased intensity
                
                // Determine if ship should move up or down
                if (obstacleCenter > shipCenter) {
                    // Move up - obstacle is below
                    const targetY = nearestObstacle.y - this.height - 30; // More clearance
                    // Apply smoothing based on distance
                    this.targetY = shipCenter * (1 - avoidanceIntensity) + targetY * avoidanceIntensity;
                } else {
                    // Move down - obstacle is above
                    const targetY = nearestObstacle.y + nearestObstacle.size + 30; // More clearance
                    // Apply smoothing based on distance
                    this.targetY = shipCenter * (1 - avoidanceIntensity) + targetY * avoidanceIntensity;
                }
                
                // Keep target in bounds
                this.targetY = Math.max(this.height/2, Math.min(this.canvas.height - this.height/2, this.targetY));
            }
        }
        
        // Apply easing to movement toward target position
        const distToTarget = this.targetY - shipCenter;
        
        // Velocity-based movement with inertia
        if (!this.velocity) this.velocity = 0;
        
        // Apply different acceleration based on distance
        let acceleration = 0;
        // Increase acceleration slightly to ensure the ship can react in time
        const maxAcceleration = 0.015; // Increased from 0.008
        
        if (Math.abs(distToTarget) > 100) {
            acceleration = maxAcceleration; // Maximum acceleration for larger distances
        } else if (Math.abs(distToTarget) > 50) {
            acceleration = maxAcceleration * 0.7; // Moderate acceleration
        } else if (Math.abs(distToTarget) > 10) {
            acceleration = maxAcceleration * 0.4; // Low acceleration
        } else {
            acceleration = maxAcceleration * 0.2; // Minimal acceleration for fine adjustments
        }
        
        // Apply acceleration in the right direction
        if (distToTarget > 0) {
            this.velocity += acceleration;
        } else if (distToTarget < 0) {
            this.velocity -= acceleration;
        }
        
        // Apply damping (acts like friction/drag)
        // Reduce damping slightly to allow more movement
        this.velocity *= 0.97; // Changed from 0.95
        
        // Apply velocity to position
        this.y += this.velocity;
        
        // Keep ship in bounds
        if (this.y < 0) {
            this.y = 0;
            this.velocity = 0; // Stop movement when hitting boundary
        }
        if (this.y > this.canvas.height - this.height) {
            this.y = this.canvas.height - this.height;
            this.velocity = 0; // Stop movement when hitting boundary
        }
        
        // Calculate vertical movement for thruster display
        this.verticalMovement = this.y - (this.previousY || this.y);
        
        // Update thruster animation
        this.thrusterFlicker = (this.thrusterFlicker + 0.2) % (Math.PI * 2);
    }
    
    findNearestObstacle(obstacles) {
        let nearest = null;
        let nearestDist = Infinity;
        
        obstacles.forEach(obstacle => {
            const dist = obstacle.x - this.x;
            
            // Only care about obstacles ahead of the ship
            if (dist > 0 && dist < nearestDist) {
                
                // Check if obstacle is in ship's path
                const shipTop = this.y;
                const shipBottom = this.y + this.height;
                const obstacleTop = obstacle.y;
                const obstacleBottom = obstacle.y + obstacle.size;
                
                if ((shipBottom >= obstacleTop && shipTop <= obstacleBottom) ||
                    dist < 300) { // Always avoid obstacles that are close
                    nearest = obstacle;
                    nearestDist = dist;
                }
            }
        });
        
        return nearest;
    }
    
    draw(ctx) {
        // Save context for rotation when out of fuel
        ctx.save();
        
        const centerY = this.y + this.height / 2;
        const centerX = this.x + this.width / 2;
        
        // Apply rotation when out of fuel
        if (this.outOfFuel) {
            ctx.translate(centerX, centerY);
            ctx.rotate(this.rotationWhenOutOfFuel);
            ctx.translate(-centerX, -centerY);
        }
        
        // Only draw thruster if not out of fuel
        if (!this.outOfFuel) {
            // Draw main thruster flame with flicker effect
            const flickerAmount = (Math.sin(this.thrusterFlicker) + 1) * 0.5; // 0 to 1
            const thrusterLength = 20 * (0.8 + flickerAmount * 0.4);
            
            // Main engine glow
            const glowGradient = ctx.createRadialGradient(
                this.x - 10, centerY, 0,
                this.x - 10, centerY, 40
            );
            glowGradient.addColorStop(0, 'rgba(255, 100, 0, 0.4)');
            glowGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
            
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(this.x - 10, centerY, 30, 0, Math.PI * 2);
            ctx.fill();
            
            // Main engine flame
            ctx.fillStyle = 'rgba(255, 200, 0, 0.8)';
            ctx.beginPath();
            ctx.moveTo(this.x - 5, centerY - 5);
            ctx.lineTo(this.x - 5 - thrusterLength, centerY);
            ctx.lineTo(this.x - 5, centerY + 5);
            ctx.closePath();
            ctx.fill();
            
            // Draw directional thrusters when moving vertically
            if (this.verticalMovement !== undefined) {
                // Moving up - bottom thrusters active
                if (this.verticalMovement < -0.5) {
                    // Bottom thruster
                    const bottomThrusterIntensity = Math.min(1, Math.abs(this.verticalMovement) / 3);
                    const bottomThrusterGradient = ctx.createRadialGradient(
                        this.x + this.width * 0.5, this.y + this.height, 0,
                        this.x + this.width * 0.5, this.y + this.height, 15 * bottomThrusterIntensity
                    );
                    bottomThrusterGradient.addColorStop(0, 'rgba(100, 200, 255, 0.8)');
                    bottomThrusterGradient.addColorStop(1, 'rgba(100, 200, 255, 0)');
                    
                    ctx.fillStyle = bottomThrusterGradient;
                    ctx.beginPath();
                    ctx.arc(this.x + this.width * 0.5, this.y + this.height, 15 * bottomThrusterIntensity, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // Bottom thruster flame
                    ctx.fillStyle = 'rgba(150, 220, 255, 0.6)';
                    ctx.beginPath();
                    ctx.moveTo(this.x + this.width * 0.5 - 5, this.y + this.height);
                    ctx.lineTo(this.x + this.width * 0.5, this.y + this.height + 10 * bottomThrusterIntensity);
                    ctx.lineTo(this.x + this.width * 0.5 + 5, this.y + this.height);
                    ctx.closePath();
                    ctx.fill();
                }
                
                // Moving down - top thrusters active
                if (this.verticalMovement > 0.5) {
                    // Top thruster
                    const topThrusterIntensity = Math.min(1, Math.abs(this.verticalMovement) / 3);
                    const topThrusterGradient = ctx.createRadialGradient(
                        this.x + this.width * 0.5, this.y, 0,
                        this.x + this.width * 0.5, this.y, 15 * topThrusterIntensity
                    );
                    topThrusterGradient.addColorStop(0, 'rgba(100, 200, 255, 0.8)');
                    topThrusterGradient.addColorStop(1, 'rgba(100, 200, 255, 0)');
                    
                    ctx.fillStyle = topThrusterGradient;
                    ctx.beginPath();
                    ctx.arc(this.x + this.width * 0.5, this.y, 15 * topThrusterIntensity, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // Top thruster flame
                    ctx.fillStyle = 'rgba(150, 220, 255, 0.6)';
                    ctx.beginPath();
                    ctx.moveTo(this.x + this.width * 0.5 - 5, this.y);
                    ctx.lineTo(this.x + this.width * 0.5, this.y - 10 * topThrusterIntensity);
                    ctx.lineTo(this.x + this.width * 0.5 + 5, this.y);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }
        
        // Draw the ship image if loaded, otherwise fallback to the original drawing
        if (this.imageLoaded) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            // Fallback to the original drawing code
            this.drawFallbackShip(ctx, centerY);
        }
        
        // Draw an "Out of Fuel" indicator if applicable
        if (this.outOfFuel) {
            ctx.fillStyle = 'rgba(255, 50, 50, 0.7)';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('OUT OF FUEL', centerX, this.y - 10);
        }
        
        // Restore context
        ctx.restore();
    }
    
    // Fallback drawing method if image fails to load
    drawFallbackShip(ctx, centerY) {
        // Main hull
        ctx.fillStyle = this.metalColor;
        
        // Hull shape
        ctx.beginPath();
        ctx.moveTo(this.x + this.width, centerY);
        ctx.lineTo(this.x + this.width * 0.7, centerY - this.height / 2);
        ctx.lineTo(this.x, centerY - this.height / 2);
        ctx.lineTo(this.x - 5, centerY);
        ctx.lineTo(this.x, centerY + this.height / 2);
        ctx.lineTo(this.x + this.width * 0.7, centerY + this.height / 2);
        ctx.closePath();
        ctx.fill();
        
        // Cockpit window
        ctx.fillStyle = this.windowColor;
        ctx.beginPath();
        ctx.ellipse(
            this.x + this.width * 0.6,
            centerY,
            this.width * 0.25,
            this.height * 0.3,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
    
    // Add a helper method to detect if any obstacle is directly ahead
    isObstacleAhead(obstacles, distance) {
        for (const obstacle of obstacles) {
            const distX = obstacle.x - (this.x + this.width);
            if (distX > 0 && distX < distance) {
                const shipTop = this.y;
                const shipBottom = this.y + this.height;
                const obstacleTop = obstacle.y;
                const obstacleBottom = obstacle.y + obstacle.size;
                
                // Check if obstacle is in ship's vertical path
                if (shipBottom >= obstacleTop && shipTop <= obstacleBottom) {
                    return true;
                }
            }
        }
        return false;
    }
}

// Obstacle class
class Obstacle {
    constructor(x, y, size) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speed = Math.random() * 2 + 2;
        this.color = `hsl(${Math.random() * 360}, 70%, 50%)`;
        this.rotation = 0;
        this.rotationSpeed = 0;
        this.nearMissSoundPlayed = false;
    }
    
    update() {
        this.x -= this.speed;
        this.rotation += this.rotationSpeed;
    }
    
    draw(ctx) {
        // Original circular obstacle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x + this.size/2, this.y + this.size/2, this.size/2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    addGlow(ctx, x, y, size, color) {
        // Create a subtle glow effect
        const gradient = ctx.createRadialGradient(
            x, y, size * 0.4,
            x, y, size * 1.2
        );
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size * 1.2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Asteroid obstacle (jagged rock shape)
class Asteroid extends Obstacle {
    constructor(x, y, size) {
        super(x, y, size);
        this.rotationSpeed = (Math.random() - 0.5) * 0.03; // Random rotation
        this.rotation = Math.random() * Math.PI * 2; // Random starting rotation
        this.vertices = this.generateVertices();
        this.color = `hsl(${Math.random() * 30 + 20}, ${Math.random() * 30 + 40}%, ${Math.random() * 20 + 30}%)`;
    }
    
    generateVertices() {
        const vertices = [];
        const numPoints = Math.floor(Math.random() * 4) + 7; // 7-10 points
        
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            // Add some randomness to the radius
            const radius = (this.size / 2) * (0.7 + Math.random() * 0.5);
            vertices.push({
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius
            });
        }
        
        return vertices;
    }
    
    update() {
        this.x -= this.speed;
        this.rotation += this.rotationSpeed;
    }
    
    draw(ctx) {
        this.addGlow(ctx, this.x + this.size/2, this.y + this.size/2, this.size, 'rgba(255,100,0,0.1)');
        
        ctx.save();
        ctx.translate(this.x + this.size/2, this.y + this.size/2);
        ctx.rotate(this.rotation);
        
        // Draw jagged asteroid
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
        
        for (let i = 1; i < this.vertices.length; i++) {
            ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
        }
        
        ctx.closePath();
        ctx.fill();
        
        // Add some surface details (craters)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        for (let i = 0; i < 3; i++) {
            const craterSize = this.size * 0.1 * Math.random();
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * (this.size/3);
            ctx.beginPath();
            ctx.arc(
                Math.cos(angle) * distance,
                Math.sin(angle) * distance,
                craterSize,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// Space Debris (satellite/trash piece)
class SpaceDebris extends Obstacle {
    constructor(x, y, size) {
        super(x, y, size, Math.random() * 1.5 + 1.5); // Slightly slower speed
        this.rotationSpeed = (Math.random() - 0.5) * 0.1; // Faster rotation
        this.rotation = Math.random() * Math.PI * 2;
        this.debrisType = Math.floor(Math.random() * 6); // 6 different debris types now
        this.color = `hsl(${Math.random() * 60 + 180}, 50%, 60%)`; // Bluish/metallic colors
        
        // Flickering light for derelict ships
        this.flickerTimer = 0;
        this.flickerState = Math.random() > 0.5;
        
        // For space stations and probes, adjust size
        if (this.debrisType === 4) {
            this.size *= 1.8; // Larger space stations
        } else if (this.debrisType === 5) {
            // Historical probes are medium sized
            this.size *= (Math.random() * 0.5 + 0.8);
            // Choose between probe or rover
            this.probeType = Math.floor(Math.random() * 3); // 0=Voyager, 1=Rover, 2=Modern Satellite
        }
    }
    
    update() {
        this.x -= this.speed;
        this.rotation += this.rotationSpeed;
        
        // Update flickering light for derelict ships and some probes
        if (this.debrisType === 3 || (this.debrisType === 5 && Math.random() < 0.1)) {
            this.flickerTimer++;
            if (this.flickerTimer > Math.random() * 20 + 10) { // Random flicker interval
                this.flickerState = !this.flickerState;
                this.flickerTimer = 0;
            }
        }
    }
    
    draw(ctx) {
        this.addGlow(ctx, this.x + this.size/2, this.y + this.size/2, this.size, 'rgba(100,150,255,0.1)');
        
        ctx.save();
        ctx.translate(this.x + this.size/2, this.y + this.size/2);
        ctx.rotate(this.rotation);
        
        // Draw different debris types based on debrisType
        switch (this.debrisType) {
            case 0: // Satellite-like
                // Main body
                ctx.fillStyle = '#A0A0A0';
                ctx.fillRect(-this.size/4, -this.size/4, this.size/2, this.size/2);
                
                // Solar panels
                ctx.fillStyle = this.color;
                ctx.fillRect(-this.size/2, -this.size/8, this.size, this.size/4);
                
                // Antenna
                ctx.strokeStyle = '#D0D0D0';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -this.size/4);
                ctx.lineTo(0, -this.size/2);
                ctx.stroke();
                break;
                
            case 1: // Panel piece
                // Draw irregular panel
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.moveTo(-this.size/2, -this.size/3);
                ctx.lineTo(this.size/2, -this.size/4);
                ctx.lineTo(this.size/3, this.size/3);
                ctx.lineTo(-this.size/3, this.size/4);
                ctx.closePath();
                ctx.fill();
                
                // Panel lines
                ctx.strokeStyle = '#505050';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-this.size/3, -this.size/6);
                ctx.lineTo(this.size/3, -this.size/6);
                ctx.moveTo(-this.size/4, 0);
                ctx.lineTo(this.size/4, 0);
                ctx.moveTo(-this.size/5, this.size/6);
                ctx.lineTo(this.size/5, this.size/6);
                ctx.stroke();
                break;
                
            case 2: // Rocket stage
                // Cylinder
                ctx.fillStyle = '#B0B0B0';
                ctx.fillRect(-this.size/6, -this.size/2, this.size/3, this.size);
                
                // Engine bell
                ctx.fillStyle = '#808080';
                ctx.beginPath();
                ctx.moveTo(-this.size/6, this.size/2);
                ctx.lineTo(-this.size/3, this.size/2 + this.size/4);
                ctx.lineTo(this.size/3, this.size/2 + this.size/4);
                ctx.lineTo(this.size/6, this.size/2);
                ctx.closePath();
                ctx.fill();
                
                // Details
                ctx.fillStyle = '#606060';
                ctx.fillRect(-this.size/6, -this.size/3, this.size/3, this.size/6);
                break;
                
            case 3: // Derelict Spaceship
                // Ship hull - damaged
                ctx.fillStyle = '#505050';
                
                // Draw damaged hull
                ctx.beginPath();
                ctx.moveTo(-this.size/2, -this.size/5);
                ctx.lineTo(-this.size/3, -this.size/3);
                ctx.lineTo(this.size/2, -this.size/4);
                ctx.lineTo(this.size/2, this.size/4);
                ctx.lineTo(-this.size/3, this.size/3);
                ctx.lineTo(-this.size/2, this.size/5);
                ctx.closePath();
                ctx.fill();
                
                // Draw cracks on hull
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-this.size/4, -this.size/4);
                ctx.lineTo(0, 0);
                ctx.lineTo(this.size/4, this.size/4);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(this.size/4, -this.size/5);
                ctx.lineTo(-this.size/6, this.size/7);
                ctx.stroke();
                
                // Cockpit/viewport (damaged)
                ctx.fillStyle = '#203040';
                ctx.beginPath();
                ctx.arc(this.size/5, 0, this.size/8, 0, Math.PI * 2);
                ctx.fill();
                
                // Add flickering light
                if (this.flickerState) {
                    ctx.fillStyle = 'rgba(255, 100, 50, 0.7)';
                    ctx.beginPath();
                    ctx.arc(-this.size/4, 0, this.size/12, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                // Add exposed wiring/components
                ctx.strokeStyle = '#C0C0C0';
                ctx.lineWidth = 0.5;
                for (let i = 0; i < 5; i++) {
                    const x1 = -this.size/3 + Math.random() * this.size/3;
                    const y1 = -this.size/4 + Math.random() * this.size/2;
                    const x2 = x1 + (Math.random() - 0.5) * this.size/4;
                    const y2 = y1 + (Math.random() - 0.5) * this.size/4;
                    ctx.beginPath();
                    ctx.moveTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.stroke();
                }
                break;
                
            case 4: // Abandoned Space Station
                // Main station structure
                ctx.fillStyle = '#303030';
                ctx.strokeStyle = '#404040';
                ctx.lineWidth = 2;
                
                // Central hub
                ctx.beginPath();
                ctx.arc(0, 0, this.size/4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                
                // Main modules/arms
                for (let i = 0; i < 3; i++) {
                    const angle = (i / 3) * Math.PI * 2;
                    
                    ctx.fillStyle = '#404040';
                    ctx.save();
                    ctx.rotate(angle);
                    
                    // Module arm
                    ctx.fillRect(-this.size/16, -this.size/2, this.size/8, this.size/3);
                    
                    // End module
                    ctx.fillStyle = '#505050';
                    ctx.beginPath();
                    ctx.ellipse(0, -this.size/2, this.size/6, this.size/10, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    
                    // Windows on module (most are dark, some flicker)
                    for (let j = 0; j < 3; j++) {
                        if (Math.random() < 0.2) {
                            ctx.fillStyle = 'rgba(200, 200, 100, 0.3)'; // Dim light
                        } else {
                            ctx.fillStyle = '#101010'; // Dark window
                        }
                        ctx.beginPath();
                        ctx.rect(-this.size/20 + (j % 2) * (this.size/10), 
                                -this.size/2.2 - (j * this.size/15), 
                                this.size/20, this.size/25);
                        ctx.fill();
                    }
                    
                    ctx.restore();
                }
                
                // Add floating debris around the station
                for (let i = 0; i < 5; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const distance = this.size/2 + Math.random() * this.size/4;
                    const x = Math.cos(angle) * distance;
                    const y = Math.sin(angle) * distance;
                    const debrisSize = this.size/20 + Math.random() * this.size/20;
                    
                    ctx.fillStyle = '#808080';
                    ctx.beginPath();
                    if (Math.random() < 0.5) {
                        // Circular debris
                        ctx.arc(x, y, debrisSize, 0, Math.PI * 2);
                    } else {
                        // Angular debris
                        const points = Math.floor(Math.random() * 3) + 3; // 3-5 points
                        for (let j = 0; j < points; j++) {
                            const pointAngle = (j / points) * Math.PI * 2;
                            const px = x + Math.cos(pointAngle) * debrisSize;
                            const py = y + Math.sin(pointAngle) * debrisSize;
                            if (j === 0) {
                                ctx.moveTo(px, py);
                            } else {
                                ctx.lineTo(px, py);
                            }
                        }
                    }
                    ctx.closePath();
                    ctx.fill();
                }
                
                // Solar array damage
                ctx.strokeStyle = '#606060';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(0, 0, this.size/3, 0, Math.PI * 0.8);
                ctx.stroke();
                
                // Antenna
                ctx.strokeStyle = '#707070';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(0, -this.size/4);
                ctx.lineTo(0, -this.size/2.5);
                ctx.lineTo(this.size/10, -this.size/2.2);
                ctx.stroke();
                break;
                
            case 5: // Old Probes and Rovers
                switch (this.probeType) {
                    case 0: // Voyager-style probe
                        // Main body
                        ctx.fillStyle = '#C0C0C0';
                        ctx.fillRect(-this.size/8, -this.size/3, this.size/4, this.size/1.5);
                        
                        // Main antenna dish (slightly damaged)
                        ctx.beginPath();
                        ctx.fillStyle = '#A0A0A0';
                        // Draw a slightly irregular circle for the worn dish
                        const dishRadius = this.size/3;
                        ctx.beginPath();
                        for (let i = 0; i < 20; i++) {
                            const angle = (i / 20) * Math.PI * 2;
                            const radius = dishRadius * (0.9 + Math.random() * 0.2);
                            const x = Math.cos(angle) * radius;
                            const y = Math.sin(angle) * radius;
                            if (i === 0) {
                                ctx.moveTo(x, y);
                            } else {
                                ctx.lineTo(x, y);
                            }
                        }
                        ctx.closePath();
                        ctx.fill();
                        
                        // Dish detail
                        ctx.strokeStyle = '#606060';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        for (let i = 0; i < 3; i++) {
                            const angle = (i / 3) * Math.PI * 2;
                            ctx.moveTo(0, 0);
                            ctx.lineTo(Math.cos(angle) * dishRadius * 0.9, Math.sin(angle) * dishRadius * 0.9);
                        }
                        ctx.stroke();
                        
                        // Solar panels (one damaged)
                        ctx.fillStyle = '#203060';
                        ctx.fillRect(-this.size/2, -this.size/10, this.size/2.5, this.size/5);
                        
                        // Intact panel
                        ctx.fillRect(0, -this.size/10, this.size/2.5, this.size/5);
                        
                        // Panel details
                        ctx.strokeStyle = '#505050';
                        ctx.beginPath();
                        for (let i = 0; i < 3; i++) {
                            // Left panel details
                            ctx.moveTo(-this.size/2, -this.size/10 + (i * this.size/15));
                            ctx.lineTo(-this.size/2 + this.size/2.5, -this.size/10 + (i * this.size/15));
                            
                            // Right panel details
                            ctx.moveTo(0, -this.size/10 + (i * this.size/15));
                            ctx.lineTo(this.size/2.5, -this.size/10 + (i * this.size/15));
                        }
                        ctx.stroke();
                        
                        // RTG power source
                        ctx.fillStyle = '#707070';
                        ctx.fillRect(-this.size/10, this.size/3, this.size/5, this.size/6);
                        
                        // Draw weathered effect (micrometeorite impacts)
                        for (let i = 0; i < 5; i++) {
                            const x = (Math.random() - 0.5) * this.size/2;
                            const y = (Math.random() - 0.5) * this.size/2;
                            ctx.fillStyle = '#505050';
                            ctx.beginPath();
                            ctx.arc(x, y, Math.random() * this.size/40 + this.size/80, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        
                        // Faded mission name/ID
                        if (Math.random() < 0.7) {
                            ctx.fillStyle = 'rgba(255,255,255,0.3)';
                            ctx.font = `${this.size/15}px Arial`;
                            ctx.textAlign = 'center';
                            ctx.fillText('VOYAGER', 0, -this.size/3.5);
                        }
                        
                        // Occasional very faint signal light
                        if (this.flickerState && Math.random() < 0.3) {
                            ctx.fillStyle = 'rgba(255,0,0,0.4)';
                            ctx.beginPath();
                            ctx.arc(0, this.size/4, this.size/40, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        break;
                        
                    case 1: // Mars-like rover
                        // Main body (slightly askew to show damage)
                        ctx.save();
                        ctx.rotate(Math.PI * 0.03);
                        
                        // Chassis
                        ctx.fillStyle = '#D0D0D0';
                        ctx.fillRect(-this.size/4, -this.size/6, this.size/2, this.size/3);
                        
                        // Wheel struts - some bent
                        ctx.strokeStyle = '#A0A0A0';
                        ctx.lineWidth = this.size/40;
                        
                        // Left front wheel (bent)
                        ctx.beginPath();
                        ctx.moveTo(-this.size/4, -this.size/12);
                        ctx.lineTo(-this.size/3, this.size/6);
                        ctx.stroke();
                        
                        // Right front wheel
                        ctx.beginPath();
                        ctx.moveTo(this.size/4, -this.size/12);
                        ctx.lineTo(this.size/3, this.size/6);
                        ctx.stroke();
                        
                        // Left rear wheel
                        ctx.beginPath();
                        ctx.moveTo(-this.size/4, this.size/12);
                        ctx.lineTo(-this.size/3, this.size/3);
                        ctx.stroke();
                        
                        // Right rear wheel (missing)
                        
                        // Wheels
                        ctx.fillStyle = '#707070';
                        // Front left
                        ctx.beginPath();
                        ctx.arc(-this.size/3, this.size/6, this.size/20, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Front right
                        ctx.beginPath();
                        ctx.arc(this.size/3, this.size/6, this.size/20, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Rear left
                        ctx.beginPath();
                        ctx.arc(-this.size/3, this.size/3, this.size/20, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Solar panel (damaged)
                        ctx.fillStyle = '#203060';
                        ctx.beginPath();
                        ctx.moveTo(-this.size/5, -this.size/6);
                        ctx.lineTo(this.size/5, -this.size/6);
                        ctx.lineTo(this.size/6, -this.size/3);
                        ctx.lineTo(-this.size/8, -this.size/3);
                        ctx.closePath();
                        ctx.fill();
                        
                        // Camera mast (bent)
                        ctx.strokeStyle = '#B0B0B0';
                        ctx.lineWidth = this.size/60;
                        ctx.beginPath();
                        ctx.moveTo(0, -this.size/6);
                        ctx.quadraticCurveTo(this.size/10, -this.size/3, 0, -this.size/2);
                        ctx.stroke();
                        
                        // Camera
                        ctx.fillStyle = '#505050';
                        ctx.beginPath();
                        ctx.arc(0, -this.size/2, this.size/25, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Dust/weathering effect
                        ctx.fillStyle = 'rgba(210, 180, 140, 0.3)'; // Sandy/dusty color
                        ctx.beginPath();
                        for (let i = 0; i < 20; i++) {
                            const x = (Math.random() - 0.5) * this.size/2;
                            const y = (Math.random() - 0.5) * this.size/2;
                            ctx.rect(x, y, this.size/60, this.size/60);
                        }
                        ctx.fill();
                        
                        ctx.restore();
                        break;
                        
                    case 2: // Modern satellite (Hubble-like)
                        // Main body (cylindrical telescope)
                        ctx.fillStyle = '#A0A0A0';
                        ctx.fillRect(-this.size/16, -this.size/3, this.size/8, this.size/1.5);
                        
                        // Telescope aperture (front)
                        ctx.fillStyle = '#101010';
                        ctx.beginPath();
                        ctx.arc(0, -this.size/3, this.size/16, 0, Math.PI * 2);
                        ctx.fill();
                        
                        // Solar panel wings
                        ctx.fillStyle = '#2A4480';
                        
                        // Left panel (damaged)
                        ctx.beginPath();
                        ctx.moveTo(-this.size/16, -this.size/6);
                        ctx.lineTo(-this.size/2, -this.size/6);
                        ctx.lineTo(-this.size/2.2, this.size/10);
                        ctx.lineTo(-this.size/16, this.size/6);
                        ctx.closePath();
                        ctx.fill();
                        
                        // Right panel
                        ctx.fillRect(this.size/16, -this.size/6, this.size/2.2 - this.size/16, this.size/3);
                        
                        // Panel details
                        ctx.strokeStyle = '#505050';
                        ctx.lineWidth = 0.5;
                        
                        // Left panel grid
                        for (let i = 0; i < 3; i++) {
                            ctx.beginPath();
                            ctx.moveTo(-this.size/16, -this.size/6 + i * this.size/10);
                            ctx.lineTo(-this.size/2, -this.size/6 + i * this.size/10);
                            ctx.stroke();
                        }
                        
                        for (let i = 1; i < 5; i++) {
                            ctx.beginPath();
                            ctx.moveTo(-this.size/16 - i * this.size/10, -this.size/6);
                            ctx.lineTo(-this.size/16 - i * this.size/10, this.size/6);
                            ctx.stroke();
                        }
                        
                        // Right panel grid
                        for (let i = 0; i < 4; i++) {
                            ctx.beginPath();
                            ctx.moveTo(this.size/16, -this.size/6 + i * this.size/10);
                            ctx.lineTo(this.size/2.2, -this.size/6 + i * this.size/10);
                            ctx.stroke();
                        }
                        
                        for (let i = 1; i < 5; i++) {
                            ctx.beginPath();
                            ctx.moveTo(this.size/16 + i * this.size/10, -this.size/6);
                            ctx.lineTo(this.size/16 + i * this.size/10, this.size/6);
                            ctx.stroke();
                        }
                        
                        // Communications antenna
                        ctx.strokeStyle = '#D0D0D0';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(0, this.size/4);
                        ctx.lineTo(0, this.size/2);
                        ctx.stroke();
                        
                        // Antenna dish
                        ctx.beginPath();
                        ctx.arc(0, this.size/2, this.size/20, 0, Math.PI * 2);
                        ctx.stroke();
                        
                        // NASA/ESA markings (faded)
                        if (Math.random() < 0.7) {
                            ctx.fillStyle = 'rgba(255,255,255,0.2)';
                            ctx.font = `${this.size/20}px Arial`;
                            ctx.textAlign = 'center';
                            ctx.fillText(Math.random() < 0.5 ? 'NASA' : 'ESA', 0, 0);
                        }
                        
                        // Space debris damage (micrometeorite hits)
                        for (let i = 0; i < 3; i++) {
                            const x = (Math.random() - 0.5) * this.size/4;
                            const y = (Math.random() - 0.5) * this.size/2;
                            ctx.fillStyle = '#303030';
                            ctx.beginPath();
                            ctx.arc(x, y, Math.random() * this.size/60 + this.size/120, 0, Math.PI * 2);
                            ctx.fill();
                        }
                        break;
                }
                break;
        }
        
        ctx.restore();
    }
}

// Alien Artifact obstacle class
class AlienArtifact extends Obstacle {
    constructor(x, y, size) {
        super(x, y, size, Math.random() * 1 + 0.8); // Slower speed for mysterious effect
        
        // Artifact properties
        this.artifactType = Math.floor(Math.random() * 3); // 0=Orb, 1=Crystal, 2=Advanced Tech
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02; // Slow, mysterious rotation
        
        // Pulsation/animation properties
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.pulseSpeed = 0.03 + Math.random() * 0.02;
        this.hueShift = 0;
        this.hueShiftSpeed = Math.random() * 0.5 + 0.2;
        
        // Orbiting elements for some artifacts
        this.hasOrbiter = Math.random() < 0.7;
        this.orbiterAngle = Math.random() * Math.PI * 2;
        this.orbiterSpeed = (Math.random() * 0.03) + 0.01;
        this.orbiterCount = Math.floor(Math.random() * 3) + 1;
        
        // Energy field properties
        this.energyFieldSize = 0;
        this.energyFieldMaxSize = this.size * (0.8 + Math.random() * 0.4);
        this.energyEmitting = false;
        this.energyEmitTimer = 0;
        this.energyEmitInterval = Math.floor(Math.random() * 120) + 60; // Random interval for energy pulses
        
        // Colors based on artifact type
        switch(this.artifactType) {
            case 0: // Orb
                this.baseColor = `hsl(${Math.random() * 60 + 180}, 80%, 60%)`; // Blue/cyan range
                this.glowColor = `hsl(${Math.random() * 60 + 180}, 80%, 70%)`;
                break;
            case 1: // Crystal
                this.baseColor = `hsl(${Math.random() * 60 + 280}, 70%, 50%)`; // Purple/magenta range
                this.glowColor = `hsl(${Math.random() * 60 + 280}, 70%, 60%)`;
                break;
            case 2: // Tech
                this.baseColor = `hsl(${Math.random() * 30 + 80}, 60%, 50%)`; // Yellow/green range
                this.glowColor = `hsl(${Math.random() * 30 + 80}, 60%, 60%)`;
                break;
        }
    }
    
    update() {
        super.update();
        
        // Update rotation
        this.rotation += this.rotationSpeed;
        
        // Update pulsation
        this.pulsePhase += this.pulseSpeed;
        if (this.pulsePhase > Math.PI * 2) this.pulsePhase -= Math.PI * 2;
        
        // Shift hue gradually for color cycling effect
        this.hueShift += this.hueShiftSpeed;
        if (this.hueShift > 360) this.hueShift -= 360;
        
        // Update orbiter position
        this.orbiterAngle += this.orbiterSpeed;
        
        // Update energy field
        this.energyEmitTimer++;
        if (this.energyEmitTimer >= this.energyEmitInterval) {
            if (!this.energyEmitting) {
                this.energyEmitting = true;
                this.energyFieldSize = 0;
            }
            
            if (this.energyEmitting) {
                this.energyFieldSize += this.size / 20;
                if (this.energyFieldSize >= this.energyFieldMaxSize) {
                    this.energyEmitting = false;
                    this.energyEmitTimer = 0;
                    this.energyEmitInterval = Math.floor(Math.random() * 120) + 60; // Reset interval
                }
            }
        }
    }
    
    draw(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        
        // Draw base glow effect
        const pulseSize = 1 + Math.sin(this.pulsePhase) * 0.2;
        const glowSize = this.size * 1.5 * pulseSize;
        
        const glowGradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, glowSize
        );
        glowGradient.addColorStop(0, this.glowColor);
        glowGradient.addColorStop(1, 'rgba(0,0,0,0)');
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, glowSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw energy field if emitting
        if (this.energyEmitting && this.energyFieldSize > 0) {
            const fieldOpacity = 0.6 * (1 - this.energyFieldSize / this.energyFieldMaxSize);
            const fieldColor = this.artifactType === 0 ? 'rgba(100, 200, 255, ' + fieldOpacity + ')' :
                               this.artifactType === 1 ? 'rgba(200, 100, 255, ' + fieldOpacity + ')' :
                                                        'rgba(180, 255, 100, ' + fieldOpacity + ')';
            
            ctx.strokeStyle = fieldColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, this.energyFieldSize, 0, Math.PI * 2);
            ctx.stroke();
            
            // Add some detail to the field
            ctx.strokeStyle = fieldColor.replace(')', ', 0.3)').replace('rgba', 'rgba');
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const startRadius = this.energyFieldSize * 0.7;
                const endRadius = this.energyFieldSize * 0.9;
                
                ctx.moveTo(
                    centerX + Math.cos(angle) * startRadius,
                    centerY + Math.sin(angle) * startRadius
                );
                ctx.lineTo(
                    centerX + Math.cos(angle) * endRadius,
                    centerY + Math.sin(angle) * endRadius
                );
            }
            ctx.stroke();
        }
        
        // Save context for rotation
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        
        // Draw artifact based on type
        switch(this.artifactType) {
            case 0: // Glowing Orb
                this.drawGlowingOrb(ctx);
                break;
            case 1: // Crystal
                this.drawCrystal(ctx);
                break;
            case 2: // Advanced Tech
                this.drawAdvancedTech(ctx);
                break;
        }
        
        // Draw orbiting elements if applicable
        if (this.hasOrbiter) {
            this.drawOrbiters(ctx);
        }
        
        // Restore context
        ctx.restore();
    }
    
    drawGlowingOrb(ctx) {
        const size = this.size / 2; // Radius
        const pulseSize = 1 + Math.sin(this.pulsePhase) * 0.1;
        
        // Color with hue shift for pulsing effect
        const hue = parseInt(this.baseColor.split(',')[0].split('(')[1]) + Math.sin(this.pulsePhase) * 20 + this.hueShift;
        const orbColor = `hsl(${hue}, 80%, 60%)`;
        
        // Main orb body
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size * pulseSize);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.4, orbColor);
        gradient.addColorStop(1, 'rgba(0, 50, 100, 0.5)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, size * pulseSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner core/detail
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.3 * pulseSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Energy ripples
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 3; i++) {
            const rippleSize = size * (0.6 + i * 0.2) * pulseSize;
            const opacity = 0.5 - i * 0.15;
            
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.beginPath();
            ctx.arc(0, 0, rippleSize, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    
    drawCrystal(ctx) {
        const size = this.size / 2;
        const hue = parseInt(this.baseColor.split(',')[0].split('(')[1]) + this.hueShift;
        const crystalColor = `hsl(${hue}, 70%, 50%)`;
        
        // Crystal has multiple facets/shards
        ctx.fillStyle = crystalColor;
        
        // Main crystal body (hexagonal shape)
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const radius = size * (0.8 + Math.sin(this.pulsePhase + i) * 0.1);
            
            if (i === 0) {
                ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            } else {
                ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        // Crystal facets/reflections
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        
        // Top facet
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.8);
        ctx.lineTo(-size * 0.4, -size * 0.4);
        ctx.lineTo(size * 0.4, -size * 0.4);
        ctx.closePath();
        ctx.fill();
        
        // Side facet
        ctx.beginPath();
        ctx.moveTo(size * 0.8, 0);
        ctx.lineTo(size * 0.4, -size * 0.4);
        ctx.lineTo(size * 0.4, size * 0.4);
        ctx.closePath();
        ctx.fill();
        
        // Inner glow
        const innerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.5);
        innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
        innerGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Linear light streaks (crystal refraction)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        
        const streakAngle = this.pulsePhase * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(streakAngle) * -size, Math.sin(streakAngle) * -size);
        ctx.lineTo(Math.cos(streakAngle) * size, Math.sin(streakAngle) * size);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(Math.cos(streakAngle + Math.PI/2) * -size, Math.sin(streakAngle + Math.PI/2) * -size);
        ctx.lineTo(Math.cos(streakAngle + Math.PI/2) * size, Math.sin(streakAngle + Math.PI/2) * size);
        ctx.stroke();
    }
    
    drawAdvancedTech(ctx) {
        const size = this.size / 2;
        const hue = parseInt(this.baseColor.split(',')[0].split('(')[1]) + this.hueShift;
        const techColor = `hsl(${hue}, 60%, 50%)`;
        const darkTechColor = `hsl(${hue}, 60%, 30%)`;
        
        // Main tech body (octagonal)
        ctx.fillStyle = techColor;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const radius = size * 0.8;
            
            if (i === 0) {
                ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            } else {
                ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        // Central core
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Pulsating core light
        const pulseOpacity = 0.3 + Math.sin(this.pulsePhase) * 0.2;
        ctx.fillStyle = `rgba(255, 255, 255, ${pulseOpacity})`;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Mechanical details
        ctx.fillStyle = darkTechColor;
        
        // Circuit-like patterns
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const startRadius = size * 0.3;
            const endRadius = size * 0.7;
            
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * startRadius, Math.sin(angle) * startRadius);
            ctx.lineTo(Math.cos(angle) * endRadius, Math.sin(angle) * endRadius);
            
            // Add a perpendicular segment
            const perpAngle = angle + Math.PI/2;
            const perpLength = size * 0.2;
            
            ctx.moveTo(
                Math.cos(angle) * ((startRadius + endRadius) / 2),
                Math.sin(angle) * ((startRadius + endRadius) / 2)
            );
            
            ctx.lineTo(
                Math.cos(angle) * ((startRadius + endRadius) / 2) + Math.cos(perpAngle) * perpLength,
                Math.sin(angle) * ((startRadius + endRadius) / 2) + Math.sin(perpAngle) * perpLength
            );
            
            ctx.stroke();
        }
        
        // Moving mechanical parts
        const rotatingPart = this.pulsePhase * 2;
        
        ctx.save();
        ctx.rotate(rotatingPart);
        
        // Rotating elements
        ctx.fillStyle = darkTechColor;
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;
            
            ctx.save();
            ctx.rotate(angle);
            ctx.fillRect(-size * 0.1, -size * 0.6, size * 0.2, size * 0.2);
            ctx.restore();
        }
        
        ctx.restore();
    }
    
    drawOrbiters(ctx) {
        // Draw small elements orbiting the artifact
        const orbitRadius = this.size * 0.8;
        
        for (let i = 0; i < this.orbiterCount; i++) {
            const angle = this.orbiterAngle + (i / this.orbiterCount) * Math.PI * 2;
            const x = Math.cos(angle) * orbitRadius;
            const y = Math.sin(angle) * orbitRadius;
            const orbiterSize = this.size * 0.1;
            
            // Determine orbiter shape based on artifact type
            switch(this.artifactType) {
                case 0: // Orb - small light balls
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    ctx.beginPath();
                    ctx.arc(x, y, orbiterSize, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                    
                case 1: // Crystal - small shards
                    ctx.fillStyle = this.baseColor;
                    ctx.beginPath();
                    ctx.moveTo(x, y - orbiterSize);
                    ctx.lineTo(x + orbiterSize, y + orbiterSize);
                    ctx.lineTo(x - orbiterSize, y + orbiterSize);
                    ctx.closePath();
                    ctx.fill();
                    break;
                    
                case 2: // Tech - small mechanical bits
                    ctx.fillStyle = this.baseColor;
                    ctx.fillRect(x - orbiterSize, y - orbiterSize, orbiterSize * 2, orbiterSize * 2);
                    
                    // Add mechanical detail
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    ctx.fillRect(x - orbiterSize / 2, y - orbiterSize / 2, orbiterSize, orbiterSize);
                    break;
            }
            
            // Add connecting energy beam/line to main artifact
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 + Math.sin(this.pulsePhase + i) * 0.1})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
    }
}

// Refuel Ship class
class RefuelShip {
    constructor(x, y, canvas, targetShip) {
        this.x = x;
        this.y = y;
        this.width = 150;
        this.height = 80;
        this.canvas = canvas;
        this.targetShip = targetShip;
        this.state = 'approaching'; // approaching, refueling, departing
        this.speed = 2;
        this.dockingOffset = { x: 80, y: -20 }; // Position relative to player ship when docked
        
        // Connection tube properties
        this.tubeExtended = 0; // 0 to 1 for animation
        
        // Thruster animation
        this.thrusterFlicker = 0;
        
        // Create fuel tanker image from SVG
        this.image = new Image();
        this.image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="300" height="160" viewBox="0 0 300 160">
            <!-- Main tanker body -->
            <rect x="50" y="60" width="200" height="40" rx="10" fill="#708090" stroke="#505060" stroke-width="2"/>
            
            <!-- Fuel tanks -->
            <ellipse cx="100" cy="60" rx="40" ry="20" fill="#607080" stroke="#505060" stroke-width="2"/>
            <ellipse cx="180" cy="60" rx="40" ry="20" fill="#607080" stroke="#505060" stroke-width="2"/>
            
            <!-- Cockpit -->
            <path d="M 250,80 L 280,70 L 280,90 L 250,80 Z" fill="#4682B4" stroke="#304050" stroke-width="2"/>
            
            <!-- Engine section -->
            <rect x="20" y="65" width="30" height="30" rx="5" fill="#607080" stroke="#505060" stroke-width="2"/>
            
            <!-- Docking mechanism -->
            <rect x="240" y="70" width="20" height="20" rx="3" fill="#A0A0A0" stroke="#808080" stroke-width="2"/>
            
            <!-- Details -->
            <rect x="90" y="70" width="120" height="5" fill="#505060"/>
            <rect x="90" y="85" width="120" height="5" fill="#505060"/>
            <text x="130" y="83" font-family="Arial" font-size="12" fill="#FFFFFF">FUEL TANKER</text>
        </svg>
        `);
        
        // Refueling tube image
        this.tubeImage = new Image();
        this.tubeImage.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="50" viewBox="0 0 100 50">
            <!-- Flexible refueling tube -->
            <path d="M 0,25 Q 50,0 100,25" fill="none" stroke="#A0A0A0" stroke-width="10" stroke-linecap="round"/>
            <path d="M 0,25 Q 50,0 100,25" fill="none" stroke="#808080" stroke-width="8" stroke-linecap="round"/>
            <path d="M 0,25 Q 50,0 100,25" fill="none" stroke="#C0C0C0" stroke-width="5" stroke-dasharray="2,4" stroke-linecap="round"/>
        </svg>
        `);
    }
    
    hasReachedPlayer() {
        const targetX = this.targetShip.x + this.dockingOffset.x;
        return Math.abs(this.x - targetX) < 5;
    }
    
    update() {
        // Track player ship during refueling
        if (this.state === 'refueling') {
            const targetX = this.targetShip.x + this.dockingOffset.x;
            const targetY = this.targetShip.y + this.dockingOffset.y;
            
            // Smoothly follow player ship
            this.x = targetX;
            this.y = targetY;
            
            // Animate tube extension
            this.tubeExtended = Math.min(1, this.tubeExtended + 0.05);
        }
        // Move toward player ship when approaching
        else if (this.state === 'approaching') {
            const targetX = this.targetShip.x + this.dockingOffset.x;
            const targetY = this.targetShip.y + this.dockingOffset.y;
            
            // Move toward target position
            const dx = targetX - this.x;
            const dy = targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > this.speed) {
                this.x += (dx / distance) * this.speed;
                this.y += (dy / distance) * this.speed;
            } else {
                this.x = targetX;
                this.y = targetY;
            }
            
            // Begin retracting tube
            this.tubeExtended = 0;
        }
        // Move away when departing
        else if (this.state === 'departing') {
            this.x += this.speed * 2;
            
            // Retract tube
            this.tubeExtended = Math.max(0, this.tubeExtended - 0.05);
        }
        
        // Update thruster animation
        this.thrusterFlicker = (this.thrusterFlicker + 0.2) % (Math.PI * 2);
    }
    
    draw(ctx) {
        // Draw the tanker
        ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        
        // Draw thrusters appropriate to state
        const centerY = this.y + this.height / 2;
        const flickerAmount = (Math.sin(this.thrusterFlicker) + 1) * 0.5; // 0 to 1
        
        if (this.state === 'approaching') {
            // Draw right thrusters (pushing left)
            this.drawThruster(ctx, this.x + this.width, centerY, 20, flickerAmount, true);
        } else if (this.state === 'departing') {
            // Draw left thrusters (pushing right)
            this.drawThruster(ctx, this.x, centerY, 20, flickerAmount, false);
        }
        
        // Draw connection tube if docked or docking/undocking
        if (this.tubeExtended > 0) {
            // Calculate tube endpoints
            const tubeStartX = this.x + 240;
            const tubeStartY = this.y + this.height/2;
            const tubeEndX = this.targetShip.x + this.targetShip.width/2;
            const tubeEndY = this.targetShip.y + 5;
            
            // Draw tube between ships
            const tubeWidth = 100 * this.tubeExtended;
            if (tubeWidth > 10) { // Only draw if somewhat visible
                ctx.save();
                
                // Position at start point
                ctx.translate(tubeStartX, tubeStartY);
                
                // Calculate angle
                const dx = tubeEndX - tubeStartX;
                const dy = tubeEndY - tubeStartY;
                const angle = Math.atan2(dy, dx);
                ctx.rotate(angle);
                
                // Calculate distance
                const distance = Math.sqrt(dx*dx + dy*dy);
                
                // Draw the tube scaled to fit
                ctx.drawImage(this.tubeImage, 0, -25, distance * this.tubeExtended, 50);
                
                ctx.restore();
                
                // Draw fuel flow particles if actively refueling
                if (this.state === 'refueling' && this.tubeExtended > 0.9) {
                    this.drawFuelFlow(ctx, tubeStartX, tubeStartY, tubeEndX, tubeEndY);
                }
            }
        }
    }
    
    drawThruster(ctx, x, y, length, flicker, isRightSide) {
        // Thruster position adjustment
        const thrusterX = isRightSide ? x : x;
        const direction = isRightSide ? 1 : -1;
        
        // Thruster glow
        const glowGradient = ctx.createRadialGradient(
            thrusterX, y, 0,
            thrusterX, y, 30
        );
        glowGradient.addColorStop(0, 'rgba(255, 100, 0, 0.6)');
        glowGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(thrusterX, y, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Thruster flame
        const flameLength = length * (0.8 + flicker * 0.4);
        
        ctx.fillStyle = 'rgba(255, 200, 0, 0.8)';
        ctx.beginPath();
        ctx.moveTo(thrusterX, y - 8);
        ctx.lineTo(thrusterX + flameLength * direction, y);
        ctx.lineTo(thrusterX, y + 8);
        ctx.closePath();
        ctx.fill();
    }
    
    drawFuelFlow(ctx, startX, startY, endX, endY) {
        // Draw fuel flow particles
        ctx.fillStyle = 'rgba(0, 200, 255, 0.6)';
        
        // Calculate vector between points
        const dx = endX - startX;
        const dy = endY - startY;
        const distance = Math.sqrt(dx*dx + dy*dy);
        const normalizedDx = dx / distance;
        const normalizedDy = dy / distance;
        
        // Draw multiple fuel particles along the tube
        for (let i = 0; i < 8; i++) {
            // Position along tube (use time for movement)
            const progress = ((Date.now() / 100) + i) % 1;
            
            // Position
            const particleX = startX + normalizedDx * distance * progress;
            const particleY = startY + normalizedDy * distance * progress;
            
            // Draw particle
            ctx.beginPath();
            ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Black Hole Remnant class
class BlackHoleRemnant extends Obstacle {
    constructor(x, y, size) {
        // Black holes move slower than other obstacles
        const speed = Math.random() * 0.8 + 0.4;
        super(x, y, size, speed);
        
        // Black hole properties
        this.eventHorizonRadius = size * 0.2; // The actual "hole"
        this.accretionDiskRadius = size * 0.6; // The glowing material around it
        this.lensEffectRadius = size * 1.5; // How far the gravitational lensing extends
        
        // Visual properties
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = 0.001 + Math.random() * 0.002; // Very slow rotation
        this.timeOffset = Math.random() * 1000; // For animations
        
        // Accretion disk properties
        this.accretionParticles = [];
        this.createAccretionDisk();
        
        // Gravitational influence
        this.influenceRadius = size * 4; // How far gravity extends
        this.gravitationalStrength = 0.005 + (Math.random() * 0.01); // How strongly it pulls
        
        // Warped space background
        this.warpedStars = [];
        this.generateWarpedSpace(30 + Math.floor(size / 10));
    }
    
    createAccretionDisk() {
        // Create particles for the accretion disk
        const particleCount = Math.floor(this.size / 2) + 20;
        
        for (let i = 0; i < particleCount; i++) {
            // Calculate position in disk
            const angle = Math.random() * Math.PI * 2;
            const distance = this.eventHorizonRadius + 
                             (Math.random() * (this.accretionDiskRadius - this.eventHorizonRadius));
            
            // Calculate orbital speed (closer = faster)
            const orbitalSpeed = 0.01 + (0.04 * (1 - (distance / this.accretionDiskRadius)));
            
            // Color varies with distance (hotter near event horizon)
            const distanceRatio = (distance - this.eventHorizonRadius) / 
                                 (this.accretionDiskRadius - this.eventHorizonRadius);
            
            let color;
            if (distanceRatio < 0.2) {
                color = 'rgba(255, 255, 255, 0.9)'; // White hot inner disk
            } else if (distanceRatio < 0.4) {
                color = 'rgba(200, 200, 255, 0.8)'; // Blue-white
            } else if (distanceRatio < 0.7) {
                color = 'rgba(100, 150, 255, 0.7)'; // Blue
            } else {
                color = 'rgba(50, 100, 200, 0.6)'; // Outer blue
            }
            
            this.accretionParticles.push({
                angle,
                distance,
                speed: orbitalSpeed,
                size: Math.random() * 3 + 1,
                color
            });
        }
    }
    
    generateWarpedSpace(starCount) {
        for (let i = 0; i < starCount; i++) {
            // Add stars in the vicinity of the black hole
            const angle = Math.random() * Math.PI * 2;
            // Stars start outside the accretion disk
            const distance = this.accretionDiskRadius + Math.random() * 
                            (this.lensEffectRadius - this.accretionDiskRadius);
            
            // Different star brightnesses
            const opacity = Math.random() * 0.7 + 0.3;
            
            this.warpedStars.push({
                angle,
                distance,
                baseDistance: distance, // Original distance for warping calculations
                size: Math.random() * 1.5 + 0.5,
                color: `rgba(255, 255, 255, ${opacity})`
            });
        }
    }
    
    update() {
        super.update();
        
        // Rotate the black hole
        this.rotation += this.rotationSpeed;
        
        // Update accretion disk particles
        this.accretionParticles.forEach(particle => {
            particle.angle += particle.speed;
            if (particle.angle > Math.PI * 2) particle.angle -= Math.PI * 2;
            
            // Slowly decrease distance (material falls in)
            particle.distance -= 0.01 * (1 - (particle.distance / this.accretionDiskRadius));
            
            // If particle crosses event horizon, reset it
            if (particle.distance < this.eventHorizonRadius) {
                particle.distance = this.accretionDiskRadius;
                particle.angle = Math.random() * Math.PI * 2;
            }
        });
        
        // Update warped space
        const time = Date.now() * 0.001 + this.timeOffset;
        this.warpedStars.forEach(star => {
            // Apply gravitational lensing effect - stars appear to orbit
            star.angle += 0.002 * (1 - star.distance / this.lensEffectRadius);
            
            // Add warping effect - stars closer to the event horizon get pulled inward
            const warpFactor = Math.max(0, 1 - (star.distance / this.lensEffectRadius));
            // Pulsing warp effect
            const timeFactor = Math.sin(time + star.angle) * 0.2 + 0.8;
            star.distance = star.baseDistance * (1 - (warpFactor * 0.5 * timeFactor));
        });
    }
    
    draw(ctx) {
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;
        
        // Draw gravitational lensing effect
        this.drawGravitationalLensing(ctx, centerX, centerY);
        
        // Draw accretion disk
        this.drawAccretionDisk(ctx, centerX, centerY);
        
        // Draw event horizon (actual black hole)
        ctx.fillStyle = 'rgba(0, 0, 0, 1)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.eventHorizonRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw the very thin bright photon sphere
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.eventHorizonRadius * 1.2, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw warped space (stars affected by gravity)
        this.drawWarpedSpace(ctx, centerX, centerY);
    }
    
    drawGravitationalLensing(ctx, centerX, centerY) {
        // Create a subtle blue glow around the black hole
        const lensGradient = ctx.createRadialGradient(
            centerX, centerY, this.eventHorizonRadius,
            centerX, centerY, this.lensEffectRadius
        );
        
        lensGradient.addColorStop(0, 'rgba(0, 30, 60, 0.7)');
        lensGradient.addColorStop(0.4, 'rgba(0, 30, 60, 0.3)');
        lensGradient.addColorStop(0.8, 'rgba(0, 10, 20, 0.1)');
        lensGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = lensGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.lensEffectRadius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawAccretionDisk(ctx, centerX, centerY) {
        // Draw each particle in the accretion disk
        this.accretionParticles.forEach(particle => {
            const x = centerX + Math.cos(particle.angle) * particle.distance;
            const y = centerY + Math.sin(particle.angle) * particle.distance;
            
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(x, y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Add a glow effect to the whole disk
        const diskGradient = ctx.createRadialGradient(
            centerX, centerY, this.eventHorizonRadius,
            centerX, centerY, this.accretionDiskRadius
        );
        
        diskGradient.addColorStop(0, 'rgba(100, 200, 255, 0.5)');
        diskGradient.addColorStop(0.7, 'rgba(50, 100, 200, 0.2)');
        diskGradient.addColorStop(1, 'rgba(0, 50, 100, 0)');
        
        ctx.fillStyle = diskGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.accretionDiskRadius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawWarpedSpace(ctx, centerX, centerY) {
        // Draw stars affected by gravitational lensing
        this.warpedStars.forEach(star => {
            const x = centerX + Math.cos(star.angle) * star.distance;
            const y = centerY + Math.sin(star.angle) * star.distance;
            
            // Stretch effect stronger closer to black hole
            const stretchFactor = 1 + 5 * Math.max(0, 1 - (star.distance / this.lensEffectRadius));
            
            ctx.fillStyle = star.color;
            ctx.beginPath();
            
            // Stars close to black hole get stretched into arcs
            if (star.distance < this.lensEffectRadius * 0.6) {
                // Direction of stretching (tangential to orbit)
                const tangentAngle = star.angle + Math.PI / 2;
                
                // Draw stretched star (small arc)
                ctx.arc(
                    x, y, 
                    star.size, 
                    tangentAngle - 0.1 * stretchFactor, 
                    tangentAngle + 0.1 * stretchFactor
                );
            } else {
                // Regular stars farther out
                ctx.arc(x, y, star.size, 0, Math.PI * 2);
            }
            
            ctx.fill();
        });
    }
    
    // Method to affect nearby objects with gravity
    applyGravitationalForce(object) {
        // Calculate distance to object center
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;
        
        const objectCenterX = object.x + object.width / 2;
        const objectCenterY = object.y + object.height / 2;
        
        const dx = centerX - objectCenterX;
        const dy = centerY - objectCenterY;
        const distanceSquared = dx * dx + dy * dy;
        const distance = Math.sqrt(distanceSquared);
        
        // Only affect objects within influence radius
        if (distance < this.influenceRadius) {
            // Calculate gravitational force (stronger when closer)
            const forceFactor = this.gravitationalStrength * (1 - distance / this.influenceRadius);
            
            // Return the force vector
            return {
                x: dx / distance * forceFactor,
                y: dy / distance * forceFactor
            };
        }
        
        return { x: 0, y: 0 }; // No influence
    }
}

// NebulaCloud class
class NebulaCloud extends Obstacle {
    constructor(x, y, size) {
        // Nebulae move slower than other obstacles
        const speed = Math.random() * 0.6 + 0.2; // Very slow drift
        super(x, y, size, speed);
        
        // Nebula properties
        this.nebulaType = Math.floor(Math.random() * 3); // 0=Diffuse, 1=Emission, 2=Dark
        this.density = Math.random(); // 0-1, affects both visuals and gameplay
        this.cloudParticles = [];
        this.starPoints = [];
        
        // Visual properties
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.002; // Very slow rotation
        this.expansionFactor = 0;
        this.expansionRate = 0.0005 + Math.random() * 0.001;
        this.maxExpansion = 0.2 + Math.random() * 0.3;
        this.expansionDirection = 1;
        
        // Colors
        this.generateColorScheme();
        
        // Create the nebula structure
        this.generateNebulaStructure();
        
        // Create embedded stars
        this.generateStars();
        
        // Dynamic properties
        this.time = Math.random() * 1000;
        this.isTreacherous = this.density > 0.7 && Math.random() < 0.4; // Some dense nebulae are dangerous
    }
    
    generateColorScheme() {
        // Create a color scheme based on nebula type
        switch(this.nebulaType) {
            case 0: // Diffuse nebula (blues, purples)
                this.primaryColor = `hsl(${220 + Math.random() * 60}, 80%, 70%)`;
                this.secondaryColor = `hsl(${280 + Math.random() * 40}, 70%, 60%)`;
                this.tertiaryColor = `hsl(${180 + Math.random() * 40}, 60%, 50%)`;
                this.particleOpacityFactor = 0.5 + Math.random() * 0.3;
                break;
                
            case 1: // Emission nebula (reds, oranges, yellows)
                this.primaryColor = `hsl(${0 + Math.random() * 30}, 80%, 60%)`;
                this.secondaryColor = `hsl(${30 + Math.random() * 20}, 90%, 65%)`;
                this.tertiaryColor = `hsl(${50 + Math.random() * 20}, 80%, 70%)`;
                this.particleOpacityFactor = 0.6 + Math.random() * 0.3;
                break;
                
            case 2: // Dark nebula (greens, teals, with dark center)
                this.primaryColor = `hsl(${130 + Math.random() * 40}, 70%, 40%)`;
                this.secondaryColor = `hsl(${170 + Math.random() * 30}, 60%, 35%)`;
                this.tertiaryColor = `hsl(${200 + Math.random() * 20}, 50%, 30%)`;
                this.particleOpacityFactor = 0.7 + Math.random() * 0.2;
                break;
        }
        
        // Create colorful dust hues - slight variations on the main colors
        this.dustHues = [];
        const baseHue = parseInt(this.primaryColor.split('(')[1].split(',')[0]);
        for (let i = 0; i < 5; i++) {
            this.dustHues.push((baseHue + i * 15) % 360);
        }
    }
    
    generateNebulaStructure() {
        // Number of particles based on size and density
        const particleCount = Math.floor(this.size * (0.5 + this.density * 2));
        
        // Create particles with positions, sizes, and colors
        for (let i = 0; i < particleCount; i++) {
            // Use a gaussian-like distribution to cluster particles toward the center
            let distanceFromCenter = Math.pow(Math.random(), 1.5) * this.size / 1.5;
            let angle = Math.random() * Math.PI * 2;
            
            // Position relative to center
            let x = Math.cos(angle) * distanceFromCenter;
            let y = Math.sin(angle) * distanceFromCenter;
            
            // Vary the size based on distance (larger toward center)
            let sizeFactor = 1 - (distanceFromCenter / (this.size / 1.5));
            let particleSize = (5 + Math.random() * 20) * sizeFactor;
            
            // Determine particle color
            let colorRoll = Math.random();
            let color;
            if (colorRoll < 0.5) {
                color = this.primaryColor;
            } else if (colorRoll < 0.8) {
                color = this.secondaryColor;
            } else {
                color = this.tertiaryColor;
            }
            
            // Vary opacity by distance and randomness
            let baseOpacity = (1 - distanceFromCenter / (this.size / 1.5)) * this.particleOpacityFactor;
            let opacity = Math.max(0.05, baseOpacity * (0.3 + Math.random() * 0.7));
            
            // Some particles pulse in brightness
            let pulseSpeed = 0.02 + Math.random() * 0.03;
            let pulseAmount = Math.random() * 0.3 + 0.1;
            let pulseOffset = Math.random() * Math.PI * 2;
            
            this.cloudParticles.push({
                x, y,
                size: particleSize,
                color: color.replace(')', `, ${opacity})`).replace('hsl', 'hsla'),
                baseOpacity: opacity,
                pulseSpeed,
                pulseAmount,
                pulseOffset,
                // Additional effects for dark nebulae
                absorptionFactor: this.nebulaType === 2 ? 0.2 + Math.random() * 0.4 : 0
            });
        }
        
        // For denser nebulae, add some dust particles
        if (this.density > 0.4) {
            const dustCount = Math.floor(this.size * this.density);
            for (let i = 0; i < dustCount; i++) {
                let distanceFromCenter = Math.random() * this.size;
                let angle = Math.random() * Math.PI * 2;
                
                let x = Math.cos(angle) * distanceFromCenter;
                let y = Math.sin(angle) * distanceFromCenter;
                
                // Tiny dust particles
                let dustSize = 1 + Math.random() * 3;
                
                // Random dust color from the dust hues
                let hue = this.dustHues[Math.floor(Math.random() * this.dustHues.length)];
                let saturation = 70 + Math.random() * 30;
                let lightness = 60 + Math.random() * 30;
                let opacity = 0.1 + Math.random() * 0.3;
                
                this.cloudParticles.push({
                    x, y,
                    size: dustSize,
                    color: `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`,
                    isDust: true,
                    driftSpeed: (Math.random() - 0.5) * 0.05,
                    driftAngle: Math.random() * Math.PI * 2
                });
            }
        }
        
        // For treacherous nebulae, add some dangerous energy nodes
        if (this.isTreacherous) {
            const nodeCount = Math.floor(3 + this.size / 30);
            for (let i = 0; i < nodeCount; i++) {
                let distanceFromCenter = Math.random() * this.size * 0.7;
                let angle = Math.random() * Math.PI * 2;
                
                let x = Math.cos(angle) * distanceFromCenter;
                let y = Math.sin(angle) * distanceFromCenter;
                
                // Energy nodes
                let nodeSize = 5 + Math.random() * 10;
                
                // Dangerous nodes have a specific color
                let color = this.nebulaType === 0 ? 'rgba(100, 100, 255, 0.8)' :
                           this.nebulaType === 1 ? 'rgba(255, 100, 50, 0.8)' :
                                                  'rgba(50, 200, 50, 0.8)';
                
                this.cloudParticles.push({
                    x, y,
                    size: nodeSize,
                    color,
                    isDangerous: true,
                    pulseSpeed: 0.05 + Math.random() * 0.05,
                    pulseAmount: 0.5,
                    pulseOffset: Math.random() * Math.PI * 2
                });
            }
        }
    }
    
    generateStars() {
        // Create embedded stars that shine through the nebula
        const starCount = Math.floor(this.size / 10 * (1 - this.density * 0.8));
        
        for (let i = 0; i < starCount; i++) {
            let distanceFromCenter = Math.random() * this.size;
            let angle = Math.random() * Math.PI * 2;
            
            let x = Math.cos(angle) * distanceFromCenter;
            let y = Math.sin(angle) * distanceFromCenter;
            
            // Star size larger toward center
            let sizeFactor = 1 - (distanceFromCenter / this.size) * 0.5;
            let starSize = (1 + Math.random() * 2) * sizeFactor;
            
            // Star brightness
            let brightness = 0.7 + Math.random() * 0.3;
            
            // Some stars twinkle
            let twinkleSpeed = 0.05 + Math.random() * 0.1;
            let twinkleAmount = Math.random() * 0.3;
            
            this.starPoints.push({
                x, y,
                size: starSize,
                brightness,
                twinkleSpeed,
                twinkleAmount,
                twinkleOffset: Math.random() * Math.PI * 2
            });
        }
    }
    
    update() {
        super.update();
        
        // Update time for animations
        this.time += 0.016; // Approximately 60fps
        
        // Update expansion/contraction
        this.expansionFactor += this.expansionRate * this.expansionDirection;
        if (this.expansionFactor > this.maxExpansion) {
            this.expansionDirection = -1;
        } else if (this.expansionFactor < 0) {
            this.expansionDirection = 1;
        }
        
        // Update rotation
        this.rotation += this.rotationSpeed;
        
        // Update dust particles drift
        this.cloudParticles.forEach(particle => {
            if (particle.isDust) {
                particle.x += Math.cos(particle.driftAngle) * particle.driftSpeed;
                particle.y += Math.sin(particle.driftAngle) * particle.driftSpeed;
                
                // Slowly change drift direction
                particle.driftAngle += (Math.random() - 0.5) * 0.02;
            }
        });
    }
    
    draw(ctx) {
        const centerX = this.x + this.size / 2;
        const centerY = this.y + this.size / 2;
        
        // Save context for rotation and translation
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        
        // Draw nebula cloud particles
        this.cloudParticles.forEach(particle => {
            const pulseEffect = particle.pulseAmount ? 
                particle.pulseAmount * Math.sin(this.time * particle.pulseSpeed + particle.pulseOffset) : 0;
            
            // Scale position based on expansion factor
            const scaleFactor = 1 + this.expansionFactor;
            const drawX = particle.x * scaleFactor;
            const drawY = particle.y * scaleFactor;
            
            // Draw based on particle type
            if (particle.isDust) {
                // Simple small dust particles
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(drawX, drawY, particle.size, 0, Math.PI * 2);
                ctx.fill();
            } else if (particle.isDangerous) {
                // Energy nodes with special effects
                // Pulsing glow
                const nodeGlowSize = particle.size * (1.5 + pulseEffect);
                const gradient = ctx.createRadialGradient(
                    drawX, drawY, 0,
                    drawX, drawY, nodeGlowSize
                );
                gradient.addColorStop(0, particle.color);
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(drawX, drawY, nodeGlowSize, 0, Math.PI * 2);
                ctx.fill();
                
                // Core of the energy node
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.beginPath();
                ctx.arc(drawX, drawY, particle.size * 0.4, 0, Math.PI * 2);
                ctx.fill();
                
                // Optional: Add some energy tendrils
                ctx.strokeStyle = particle.color.replace('0.8', '0.4');
                ctx.lineWidth = 1;
                const tendrilCount = 4;
                for (let i = 0; i < tendrilCount; i++) {
                    const tendrilAngle = (i / tendrilCount) * Math.PI * 2 + this.time * 0.5;
                    const tendrilLength = particle.size * (1.5 + Math.sin(this.time * 2 + i) * 0.5);
                    
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY);
                    ctx.lineTo(
                        drawX + Math.cos(tendrilAngle) * tendrilLength,
                        drawY + Math.sin(tendrilAngle) * tendrilLength
                    );
                    ctx.stroke();
                }
            } else {
                // Regular cloud particles with gradient
                // Adjust opacity based on pulse if applicable
                let opacity = particle.baseOpacity;
                if (particle.pulseAmount) {
                    opacity = Math.max(0.1, opacity * (1 + pulseEffect));
                }
                
                const gradient = ctx.createRadialGradient(
                    drawX, drawY, 0,
                    drawX, drawY, particle.size
                );
                
                // Extract the color components
                const colorParts = particle.color.match(/hsla?\(([^)]+)\)/)[1].split(',');
                const hue = colorParts[0].trim();
                const saturation = colorParts[1].trim();
                const lightness = colorParts[2].trim();
                
                gradient.addColorStop(0, `hsla(${hue}, ${saturation}, ${lightness}, ${opacity})`);
                gradient.addColorStop(1, `hsla(${hue}, ${saturation}, ${lightness}, 0)`);
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(drawX, drawY, particle.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        // Draw embedded stars
        this.starPoints.forEach(star => {
            // Apply twinkling effect
            const twinkleEffect = star.twinkleAmount ? 
                star.twinkleAmount * Math.sin(this.time * star.twinkleSpeed + star.twinkleOffset) : 0;
            
            const starBrightness = Math.min(1, star.brightness + twinkleEffect);
            const starOpacity = this.nebulaType === 2 ? 
                starBrightness * (1 - this.density * 0.5) : // Stars dimmer in dark nebulae
                starBrightness;
            
            // Draw star glow
            const gradient = ctx.createRadialGradient(
                star.x, star.y, 0,
                star.x, star.y, star.size * 3
            );
            gradient.addColorStop(0, `rgba(255, 255, 255, ${starOpacity})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw star core
            ctx.fillStyle = `rgba(255, 255, 255, ${starOpacity})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // For dark nebulae, add an absorption effect over the whole cloud
        if (this.nebulaType === 2 && this.density > 0.5) {
            const darkGradient = ctx.createRadialGradient(
                0, 0, 0,
                0, 0, this.size
            );
            const opacity = 0.2 + this.density * 0.3;
            darkGradient.addColorStop(0, `rgba(0, 0, 0, ${opacity})`);
            darkGradient.addColorStop(0.7, `rgba(0, 0, 0, ${opacity * 0.7})`);
            darkGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = darkGradient;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Restore context
        ctx.restore();
        
        // Debug collision area if needed
        // ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        // ctx.strokeRect(this.x, this.y, this.size, this.size);
    }
    
    // Method to apply effects when ship passes through nebula
    applyNebulaEffect(ship) {
        // Only apply effects if ship is significantly inside the nebula
        if (this.isShipInNebulaCore(ship)) {
            if (this.isTreacherous) {
                // Dangerous nebula - slightly damage the ship or affect its controls
                return {
                    type: 'dangerous',
                    speedModifier: 0.85, // Slow down ship
                    controlModifier: 0.7, // Harder to control
                    visualEffect: 'interference' // Visual static/interference
                };
            } else if (this.nebulaType === 2 && this.density > 0.6) {
                // Dark nebula - obscures vision, harder to navigate
                return {
                    type: 'obscuring',
                    speedModifier: 0.9,
                    controlModifier: 0.8,
                    visualEffect: 'darkened'
                };
            } else {
                // Regular nebula - slight speed effect, mostly visual
                return {
                    type: 'normal',
                    speedModifier: 0.95,
                    controlModifier: 0.95,
                    visualEffect: 'colorful'
                };
            }
        }
        
        return null; // No effect if not in core
    }
    
    isShipInNebulaCore(ship) {
        // Get ship center
        const shipCenterX = ship.x + ship.width / 2;
        const shipCenterY = ship.y + ship.height / 2;
        
        // Get nebula center
        const nebulaCenterX = this.x + this.size / 2;
        const nebulaCenterY = this.y + this.size / 2;
        
        // Calculate distance from ship to nebula center
        const dx = nebulaCenterX - shipCenterX;
        const dy = nebulaCenterY - shipCenterY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Ship is in core if distance is less than 60% of nebula radius
        return distance < this.size * 0.4;
    }
}

// FriendlyShip class
class FriendlyShip {
    constructor(x, y, canvas, greetingMessage) {
        this.x = x;
        this.y = y;
        this.width = 80;
        this.height = 40;
        this.canvas = canvas;
        this.greetingMessage = greetingMessage;
        
        // Ship state: 'approaching', 'alongside', 'departing', 'departed'
        this.state = 'approaching';
        this.stateTimer = 0;
        this.stayDuration = 20 * 60; // 20 seconds at 60fps
        
        // Movement properties
        this.approachSpeed = 3;
        this.departSpeed = 2;
        this.targetY = y;
        
        // Visual properties
        this.color = `hsl(${Math.random() * 360}, 70%, 50%)`;
        this.accentColor = `hsl(${Math.random() * 360}, 70%, 70%)`;
        this.thrusterFlicker = 0;
        
        // Dialogue properties
        this.dialogueOpacity = 0;
    }
    
    update(playerShip) {
        // Update position based on state
        switch(this.state) {
            case 'approaching':
                // Move toward player ship
                this.x += this.approachSpeed;
                
                // Adjust vertical position to match player with slight offset
                this.targetY = playerShip.y - 20;
                this.y += (this.targetY - this.y) * 0.05;
                
                // Once we reach the player, switch to alongside state
                if (this.x > playerShip.x + 100) {
                    this.state = 'alongside';
                    this.stateTimer = 0;
                }
                
                // Fade in dialogue
                this.dialogueOpacity = Math.min(1, this.dialogueOpacity + 0.02);
                break;
                
            case 'alongside':
                // Stay alongside player for a while
                this.stateTimer++;
                
                // Match player's vertical movement
                this.targetY = playerShip.y - 20;
                this.y += (this.targetY - this.y) * 0.1;
                
                // After stay duration, start departing
                if (this.stateTimer >= this.stayDuration) {
                    this.state = 'departing';
                }
                break;
                
            case 'departing':
                // Move away
                this.x += this.departSpeed;
                this.y -= 1; // Gradually move upward as it leaves
                
                // Fade out dialogue
                this.dialogueOpacity = Math.max(0, this.dialogueOpacity - 0.05);
                
                // Once off screen, mark as departed
                if (this.x > this.canvas.width + 100) {
                    this.state = 'departed';
                }
                break;
        }
        
        // Animate thruster flicker
        this.thrusterFlicker = Math.random();
    }
    
    draw(ctx) {
        // Save context
        ctx.save();
        
        // Draw ship body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.height/2); // Left middle
        ctx.lineTo(this.x + this.width * 0.8, this.y); // Top right
        ctx.lineTo(this.x + this.width, this.y + this.height/2); // Right middle
        ctx.lineTo(this.x + this.width * 0.8, this.y + this.height); // Bottom right
        ctx.closePath();
        ctx.fill();
        
        // Draw cockpit
        ctx.fillStyle = this.accentColor;
        ctx.beginPath();
        ctx.ellipse(
            this.x + this.width * 0.6, 
            this.y + this.height/2, 
            this.width * 0.2, 
            this.height * 0.3, 
            0, 0, Math.PI * 2
        );
        ctx.fill();
        
        // Draw thruster flame
        if (this.state !== 'alongside') {
            const flameLength = this.width * 0.3 * (0.7 + this.thrusterFlicker * 0.3);
            const gradient = ctx.createLinearGradient(
                this.x, this.y + this.height/2,
                this.x - flameLength, this.y + this.height/2
            );
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            gradient.addColorStop(0.2, 'rgba(255, 200, 50, 0.8)');
            gradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + this.height * 0.3); // Top of engine
            ctx.lineTo(this.x - flameLength, this.y + this.height/2); // Tip of flame
            ctx.lineTo(this.x, this.y + this.height * 0.7); // Bottom of engine
            ctx.closePath();
            ctx.fill();
        }
        
        // Draw speech bubble if not departing
        if (this.dialogueOpacity > 0.1) {
            this.drawSpeechBubble(ctx);
        }
        
        // Restore context
        ctx.restore();
    }
    
    drawSpeechBubble(ctx) {
        // Set text properties
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(255, 255, 255, ${this.dialogueOpacity * 0.9})`;
        ctx.strokeStyle = `rgba(100, 100, 100, ${this.dialogueOpacity * 0.8})`;
        ctx.lineWidth = 2;
        
        // Measure text
        const maxWidth = 200;
        const lineHeight = 20;
        const words = this.greetingMessage.split(' ');
        let lines = [];
        let currentLine = words[0];
        
        // Split text into lines
        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const testLine = currentLine + " " + word;
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth) {
                lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine);
        
        // Calculate bubble dimensions
        const padding = 10;
        const bubbleWidth = maxWidth + padding * 2;
        const bubbleHeight = lines.length * lineHeight + padding * 2;
        const bubbleX = this.x + this.width/2 - bubbleWidth/2;
        const bubbleY = this.y - bubbleHeight - 20;
        
        // Draw bubble
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 10);
        ctx.fill();
        ctx.stroke();
        
        // Draw pointer
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2 - 10, bubbleY + bubbleHeight);
        ctx.lineTo(this.x + this.width/2, bubbleY + bubbleHeight + 10);
        ctx.lineTo(this.x + this.width/2 + 10, bubbleY + bubbleHeight);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Draw text
        ctx.fillStyle = `rgba(0, 0, 0, ${this.dialogueOpacity})`;
        for (let i = 0; i < lines.length; i++) {
            ctx.fillText(
                lines[i], 
                this.x + this.width/2, 
                bubbleY + padding + i * lineHeight + 14
            );
        }
    }
}

// SpacePet class
class SpacePet {
    constructor(spaceship) {
        this.owner = spaceship;
        this.x = spaceship.x - 50;
        this.y = spaceship.y;
        this.size = 20;
        this.active = true;
        
        // Choose a random pet type (0: Robot Buddy, 1: Alien Blob, 2: Space Hamster)
        this.petType = Math.floor(Math.random() * 3);
        
        // Behavior properties
        this.targetX = this.x;
        this.targetY = this.y;
        this.wobble = 0;
        this.wobbleSpeed = 0.1 + Math.random() * 0.05;
        this.playfulness = Math.random() * 0.3 + 0.1; // How much it wanders
        this.mood = 'following';  // can be 'following', 'playing', 'surprised'
        this.moodTimer = 0;
        this.moodDuration = 120; // How long each mood lasts in frames
        this.emote = '';  // Current emote to show
        this.emoteTimer = 0;
        
        // Animation properties
        this.rotation = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;
        this.blink = false;
        this.blinkTimer = 0;
        this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
    }
    
    update() {
        if (!this.active) return;
        
        // Update mood and behavior
        this.moodTimer++;
        if (this.moodTimer > this.moodDuration) {
            this.changeMood();
            this.moodTimer = 0;
            this.moodDuration = 120 + Math.random() * 180; // 2-5 seconds
        }
        
        // Update emote
        if (this.emote) {
            this.emoteTimer++;
            if (this.emoteTimer > 120) { // 2 seconds
                this.emote = '';
                this.emoteTimer = 0;
            }
        }
        
        // Update target position based on mood
        switch (this.mood) {
            case 'following':
                // Follow the owner with slight lag
                this.targetX = this.owner.x - 40 - Math.sin(this.wobble) * 5;
                this.targetY = this.owner.y + Math.sin(this.wobble * 2) * 15;
                break;
                
            case 'playing':
                // Zip around more playfully
                this.targetX = this.owner.x - 30 - Math.sin(this.wobble * 2) * 30;
                this.targetY = this.owner.y + Math.sin(this.wobble * 3) * 25;
                break;
                
            case 'surprised':
                // Back away slightly, then return
                this.targetX = this.owner.x - 60 + Math.sin(this.wobble) * 10;
                this.targetY = this.owner.y + Math.cos(this.wobble * 2) * 20;
                break;
        }
        
        // Move toward target with easing
        this.x += (this.targetX - this.x) * 0.1;
        this.y += (this.targetY - this.y) * 0.1;
        
        // Update animation properties
        this.wobble += this.wobbleSpeed;
        this.rotation += this.rotationSpeed;
        
        // Random blinking
        this.blinkTimer++;
        if (this.blinkTimer > 90 && Math.random() < 0.02) {
            this.blink = true;
            this.blinkTimer = 0;
        } else if (this.blink && this.blinkTimer > 5) {
            this.blink = false;
        }
        
        // Random emotes (if none currently)
        if (!this.emote && Math.random() < 0.002) {
            const emotes = ['❤️', '?', '!', '✨', '💤', '🚀'];
            this.emote = emotes[Math.floor(Math.random() * emotes.length)];
            this.emoteTimer = 0;
        }
    }
    
    changeMood() {
        const moods = ['following', 'playing', 'surprised'];
        const newMood = moods[Math.floor(Math.random() * moods.length)];
        
        // Don't always change mood, sometimes stay in current mood
        if (Math.random() < 0.7 || newMood === this.mood) {
            this.mood = 'following'; // Default behavior
        } else {
            this.mood = newMood;
            
            // Show an emote for mood change
            if (this.mood === 'playing') this.emote = '✨';
            if (this.mood === 'surprised') this.emote = '!';
            this.emoteTimer = 0;
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        // Draw the tether/rope connecting to the owner ship
        const ownerX = this.owner.x + this.owner.width / 2;
        const ownerY = this.owner.y + this.owner.height / 2;
        
        // Create a slightly wavy tether
        ctx.save();
        
        // Rope style
        ctx.strokeStyle = 'rgba(220, 220, 255, 0.6)';
        ctx.lineWidth = 1.5;
        
        // Calculate control points for the curve
        const dx = this.x - ownerX;
        const dy = this.y - ownerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Draw curved tether with slight wave based on wobble
        ctx.beginPath();
        ctx.moveTo(ownerX, ownerY);
        
        // Add some wave to the rope based on the pet's movement
        const waveFactor = Math.sin(this.wobble * 0.5) * 15;
        const midX = ownerX + dx * 0.5 - waveFactor;
        const midY = ownerY + dy * 0.5 + waveFactor;
        
        ctx.quadraticCurveTo(midX, midY, this.x, this.y);
        ctx.stroke();
        
        // Optional: Add small connection points
        ctx.fillStyle = 'rgba(200, 200, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(ownerX, ownerY, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
        
        // Draw pet (existing code)
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw based on pet type
        switch (this.petType) {
            case 0: // Robot Buddy
                this.drawRobot(ctx);
                break;
            case 1: // Alien Blob
                this.drawAlien(ctx);
                break;
            case 2: // Space Hamster
                this.drawHamster(ctx);
                break;
        }
        
        // Draw emote bubble if needed
        if (this.emote) {
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillStyle = 'white';
            ctx.strokeStyle = 'rgba(50, 50, 50, 0.8)';
            ctx.lineWidth = 2;
            
            // Speech bubble
            ctx.beginPath();
            ctx.arc(0, -this.size - 15, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Connector
            ctx.beginPath();
            ctx.moveTo(-5, -this.size - 5);
            ctx.lineTo(0, -this.size - 8);
            ctx.lineTo(5, -this.size - 5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            // Emote text
            ctx.fillStyle = 'black';
            ctx.fillText(this.emote, 0, -this.size - 10);
        }
        
        ctx.restore();
    }
    
    drawRobot(ctx) {
        // Robot body (square)
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
        
        // Robot antenna
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -this.size/2);
        ctx.lineTo(0, -this.size/2 - 8);
        ctx.lineTo(4, -this.size/2 - 10);
        ctx.stroke();
        
        // Eyes
        ctx.fillStyle = 'white';
        if (this.blink) {
            // Closed eyes
            ctx.fillRect(-this.size/4 - 2, -this.size/6, 4, 1);
            ctx.fillRect(this.size/4 - 2, -this.size/6, 4, 1);
        } else {
            // Open eyes
            ctx.beginPath();
            ctx.arc(-this.size/4, -this.size/6, 2, 0, Math.PI * 2);
            ctx.arc(this.size/4, -this.size/6, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Mouth
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        ctx.beginPath();
        
        if (this.mood === 'playing') {
            // Happy mouth
            ctx.arc(0, this.size/6, this.size/4, 0, Math.PI);
        } else if (this.mood === 'surprised') {
            // Surprised mouth
            ctx.beginPath();
            ctx.arc(0, this.size/6, this.size/6, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Normal mouth
            ctx.moveTo(-this.size/4, this.size/6);
            ctx.lineTo(this.size/4, this.size/6);
        }
        ctx.stroke();
    }
    
    drawAlien(ctx) {
        // Alien body (oval)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size/2, this.size/1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Alien antenna/tentacles
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        
        // Multiple wiggly tentacles
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI + this.wobble * 0.2;
            ctx.beginPath();
            ctx.moveTo(0, -this.size/2);
            ctx.quadraticCurveTo(
                Math.cos(angle) * 10, -this.size/2 - 5,
                Math.cos(angle) * 8, -this.size/2 - 12
            );
            ctx.stroke();
            
            // Small dots at ends
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(Math.cos(angle) * 8, -this.size/2 - 12, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Eyes (larger, alien-like)
        ctx.fillStyle = 'black';
        if (this.blink) {
            // Closed eyes - thin lines
            ctx.fillRect(-this.size/4 - 3, -this.size/8, 6, 1);
            ctx.fillRect(this.size/4 - 3, -this.size/8, 6, 1);
        } else {
            // Open eyes - big ovals
            ctx.beginPath();
            ctx.ellipse(-this.size/4, -this.size/8, 4, 6, 0, 0, Math.PI * 2);
            ctx.ellipse(this.size/4, -this.size/8, 4, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // White shine in eyes
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(-this.size/4 + 1, -this.size/8 - 2, 1.5, 0, Math.PI * 2);
            ctx.arc(this.size/4 + 1, -this.size/8 - 2, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Small mouth
        if (this.mood === 'playing') {
            // Happy alien
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.ellipse(0, this.size/4, this.size/6, this.size/10, 0, 0, Math.PI);
            ctx.fill();
        } else if (this.mood === 'surprised') {
            // Surprised alien
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(0, this.size/4, this.size/8, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Normal alien mouth
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.ellipse(0, this.size/4, this.size/8, this.size/12, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawHamster(ctx) {
        // Hamster body (circle)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Hamster ears
        ctx.beginPath();
        ctx.ellipse(-this.size/3, -this.size/2 + 2, this.size/6, this.size/5, 0, 0, Math.PI * 2);
        ctx.ellipse(this.size/3, -this.size/2 + 2, this.size/6, this.size/5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner ears
        ctx.fillStyle = 'rgba(255, 200, 220, 0.6)';
        ctx.beginPath();
        ctx.ellipse(-this.size/3, -this.size/2 + 2, this.size/10, this.size/8, 0, 0, Math.PI * 2);
        ctx.ellipse(this.size/3, -this.size/2 + 2, this.size/10, this.size/8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = 'black';
        if (this.blink) {
            // Closed eyes
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-this.size/3, -this.size/6);
            ctx.lineTo(-this.size/6, -this.size/6);
            ctx.moveTo(this.size/6, -this.size/6);
            ctx.lineTo(this.size/3, -this.size/6);
            ctx.stroke();
        } else {
            // Open eyes
            ctx.beginPath();
            ctx.arc(-this.size/4, -this.size/6, 2.5, 0, Math.PI * 2);
            ctx.arc(this.size/4, -this.size/6, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Nose
        ctx.fillStyle = 'rgba(255, 150, 150, 0.8)';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size/8, this.size/10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Whiskers
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1;
        
        // Left whiskers
        ctx.beginPath();
        ctx.moveTo(-this.size/8, 0);
        ctx.lineTo(-this.size/2 - 5, -this.size/8);
        ctx.moveTo(-this.size/8, 0);
        ctx.lineTo(-this.size/2 - 5, 0);
        ctx.moveTo(-this.size/8, 0);
        ctx.lineTo(-this.size/2 - 5, this.size/8);
        
        // Right whiskers
        ctx.moveTo(this.size/8, 0);
        ctx.lineTo(this.size/2 + 5, -this.size/8);
        ctx.moveTo(this.size/8, 0);
        ctx.lineTo(this.size/2 + 5, 0);
        ctx.moveTo(this.size/8, 0);
        ctx.lineTo(this.size/2 + 5, this.size/8);
        ctx.stroke();
        
        // Mouth expression based on mood
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 1;
        ctx.beginPath();
        
        if (this.mood === 'playing') {
            // Happy hamster
            ctx.arc(0, this.size/8, this.size/6, 0, Math.PI);
        } else if (this.mood === 'surprised') {
            // Surprised hamster
            ctx.fillStyle = 'rgba(255, 180, 180, 0.7)';
            ctx.beginPath();
            ctx.arc(0, this.size/6, this.size/10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else {
            // Normal hamster mouth
            ctx.moveTo(-this.size/10, this.size/8);
            ctx.lineTo(this.size/10, this.size/8);
        }
        ctx.stroke();
    }
}

// Initialize the game when page loads
window.addEventListener('load', () => {
    new SpaceVisualizer();
}); 
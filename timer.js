// Supply timestamps in milliseconds from one clock throughout a flight.
class MissionTimer {
    constructor() {
        this.dock();
    }

    dock() {
        this.phase = 'dock';
        this.paused = false;
        this.round = this.rounds = 0;
        this.task = '';
    }

    launch({ focus, rest, rounds, task = '' }, now) {
        if (![focus, rest].every(value => Number.isFinite(value) && value > 0) ||
            !Number.isSafeInteger(rounds) || rounds < 1) {
            throw new RangeError('Choose positive durations and a whole number of rounds.');
        }
        this.focusMs = focus * 60000;
        this.restMs = rest * 60000;
        this.rounds = rounds;
        this.task = task;
        this.phase = 'focus';
        this.round = 1;
        this.paused = false;
        this.deadline = now + this.focusMs;
    }

    get active() {
        return this.phase === 'focus' || this.phase === 'rest';
    }

    pause(now) {
        this.advance(now);
        if (!this.active) return;
        if (this.paused) this.deadline += now - this.pausedAt;
        else this.pausedAt = now;
        this.paused = !this.paused;
    }

    skip(now) {
        this.advance(now);
        if (this.active) this.nextPhase(this.paused ? this.pausedAt : now);
    }

    nextPhase(start) {
        if (this.phase === 'rest') {
            this.round++;
            this.phase = 'focus';
            this.deadline = start + this.focusMs;
        } else if (this.round < this.rounds) {
            this.phase = 'rest';
            this.deadline = start + this.restMs;
        } else {
            this.phase = 'done';
            this.paused = false;
        }
    }

    advance(now) {
        // Anchor each transition to its scheduled time, even after a hidden tab wakes.
        while (this.active && !this.paused && now >= this.deadline) {
            this.nextPhase(this.deadline);
        }
    }

    tick(now) {
        this.advance(now);
        const left = this.active ? this.deadline - (this.paused ? this.pausedAt : now) : 0;
        let fuel = this.phase === 'dock' ? 100 : 0;
        if (this.phase === 'focus') fuel = 100 * (left / this.focusMs);
        if (this.phase === 'rest') fuel = 100 * (1 - left / this.restMs);
        return {
            phase: this.phase, paused: this.paused, remaining: Math.ceil(left / 1000),
            round: this.round, rounds: this.rounds, task: this.task, fuel
        };
    }
}

if (typeof module !== 'undefined') module.exports = MissionTimer;

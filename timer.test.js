const test = require('node:test');
const assert = require('node:assert/strict');
const MissionTimer = require('./timer.js');

function flight() {
    const timer = new MissionTimer();
    timer.launch({ focus: 20, rest: 5, rounds: 2, task: 'Read' }, 0);
    return timer;
}

test('drain and refill depend on time, regardless of render frequency', () => {
    for (const fps of [30, 60, 120]) {
        const timer = flight();
        for (let frame = 0; frame < 1350 * fps; frame++) timer.tick(frame * 1000 / fps);
        assert.equal(timer.tick(1350000).fuel, 50);
        assert.equal(timer.tick(1350000).remaining, 150);
    }
});

test('phase boundaries and final landing have no extra break', () => {
    const timer = flight();
    assert.equal(timer.tick(600000).fuel, 50);
    assert.equal(timer.tick(1199999).remaining, 1);
    assert.deepEqual(timer.tick(1200000), {
        phase: 'rest', remaining: 300, paused: false, fuel: 0,
        round: 1, rounds: 2, task: 'Read'
    });
    assert.equal(timer.tick(1500000).fuel, 100);
    assert.equal(timer.tick(2700000).phase, 'done');
});

test('waking after a full cycle preserves elapsed time', () => {
    const timer = flight();
    assert.deepEqual(timer.tick(1800000), {
        phase: 'focus', remaining: 900, paused: false, fuel: 75,
        round: 2, rounds: 2, task: 'Read'
    });
});

test('pausing and skipping preserve a frozen clock until resumed', () => {
    const timer = flight();
    timer.pause(600000);
    assert.equal(timer.tick(3000000).remaining, 600);
    timer.skip(3000000);
    assert.equal(timer.tick(4000000).remaining, 300);
    timer.pause(4000000);
    assert.equal(timer.tick(4150000).fuel, 50);
    timer.skip(4150000);
    assert.equal(timer.tick(4150000).round, 2);
    timer.skip(4150001);
    assert.equal(timer.tick(4150001).phase, 'done');
    timer.dock();
    assert.equal(timer.tick(4150002).phase, 'dock');
});

test('invalid input cannot start a flight', () => {
    const timer = new MissionTimer();
    assert.throws(() => timer.launch({ focus: 0, rest: 5, rounds: 2 }, 0), RangeError);
    assert.equal(timer.tick(0).phase, 'dock');
});

// Both spontaneous visits and SOS calls use one shuffled radio playlist.
class Visitors {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.deck = [];
        this.motion = matchMedia('(prefers-reduced-motion: reduce)');
        this.schedule(performance.now());
    }

    schedule(now) {
        this.next = now + 120000 + Math.random() * 180000;
    }

    request(now = performance.now()) {
        if (!Number.isFinite(now)) now = performance.now();
        if (!this.deck.length) {
            this.deck = [...alienLines];
            for (let i = this.deck.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
            }
            if (this.deck.at(-1) === this.last) this.deck.reverse();
        }
        this.current = this.last = this.deck.pop();
        this.start = now;
        this.schedule(now);
        this.layoutWidth = 0;
    }

    frame(now) {
        if (now >= this.next) this.request(now);
        if (!this.current) return;
        const age = Math.max(0, now - this.start);
        if (age >= 11000) {
            this.current = null;
            return;
        }
        const {width, height} = this.canvas;
        const mobile = width <= 760;
        const area = mobile ? width : width * .48;
        const x = Math.round(area * .04);
        const y = Math.round(height - (mobile ? 106 : Math.max(125, height * .21)));
        const ctx = this.ctx;
        const color = this.color();
        const t = this.motion.matches ? 0 : age / 1000;
        const travel = this.motion.matches ? 0 : Math.max(0, 1 - age / 750, (age - 10000) / 1000);
        ctx.save();
        ctx.translate(x, y);
        ctx.save();
        ctx.translate(35 - (x + 80) * travel ** 2, Math.sin(t * 3) * 4);
        ctx.rotate(Math.sin(t * 2) * .08);
        this.saucer(ctx, t, color);
        ctx.restore();
        ctx.globalAlpha = Math.max(0, 1 - travel * 3);
        ctx.translate(76, 0);
        this.bubble(ctx, Math.min(350, Math.floor(area - x - 84)), color);
        ctx.restore();
    }

    color() {
        let hash = 0;
        for (const c of this.current.name) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
        return 'hsl(' + hash % 360 + ', 85%, 77%)';
    }

    bubble(ctx, width, color) {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const size = width < 255 ? 13 : 15;
        const lineHeight = size + 3;
        ctx.font = size + 'px Arial, sans-serif';
        if (this.layoutWidth !== width) {
            this.layoutWidth = width;
            this.rows = [];
            let row = '';
            for (const word of this.current.line.split(/\s+/)) {
                const trial = row ? row + ' ' + word : word;
                if (row && ctx.measureText(trial).width > width - 22) {
                    this.rows.push(row);
                    row = word;
                } else row = trial;
            }
            this.rows.push(row);
        }
        const h = 33 + this.rows.length * lineHeight;
        const top = Math.min(-Math.round(h / 2), 50 - h);
        ctx.beginPath();
        ctx.roundRect(0, top, width, h, 9);
        ctx.fillStyle = 'rgba(0, 0, 6, .95)';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        this.rows.forEach((row, i) => ctx.fillText(row, 11, top + 32 + lineHeight * i, width - 22));
        ctx.font = 'bold 13px monospace';
        ctx.fillStyle = color;
        ctx.fillText(this.current.name, 11, top + 14, width - 22);
    }

    saucer(ctx, t, color) {
        function oval(x, y, rx, ry, fill) {
            ctx.beginPath();
            ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fillStyle = fill;
            ctx.fill();
        }
        oval(0, 12, 16, 5 + Math.sin(22*t), color);
        oval(0, 7, 31, 9, '#374458');
        oval(0, 3, 32, 8, '#b8ccda');
        oval(0, -4, 20, 19, '#659ec7');
        oval(1, -3, 18, 18, '#173046');
        const eyes = 1 + this.current.name.length % 3;
        oval(2, -6, 14, 11, color);
        for (let i = 0; i < eyes; i++) {
            const x = 4 + (i - (eyes - 1) / 2) * 8;
            const r = 6 - eyes;
            const blink = t % 3.2 > 3.05 ? .6 : r;
            oval(x, -8, r, blink, '#fff');
            oval(x + 1, -8, r * .6, blink * .75, '#121123');
        }
        oval(5, -1, 3, 1.4 + Math.sin(19*t), '#301633');
        oval(0, 7, 31, 4, '#76899e');
        for (let i = -2; i <= 2; i++) {
            oval(i*11, 9 - i*i*.6, 3, 2, (Math.floor(t*6)+i)%3 ? color : '#fff');
        }
    }
}


class Anchorage {
    constructor(scene) {
        this.scene = scene;
        this.panel = document.querySelector('#plan');
        this.status = document.querySelector('#status');
        this.progress = 0;
    }

    move(now, delta, returning, reduced) {
        const {canvas, spaceship:ship} = this.scene;
        const w = canvas.width, h = canvas.height, mobile = w <= 760;
        const t = reduced ? 0 : now / 1000;
        const step = reduced ? 1 : delta / (returning ? 1900 : 1350);
        if (this.progress === 0) this.origin = {x:ship.x,y:ship.y};
        const p = this.progress = Math.max(0, Math.min(1, this.progress + (returning ? step : -step)));
        this.scene.safe = p > 0;
        ship.moored = p >= .98;
        if (!p) return;
        const ease = v => v*v*(3-2*v);
        this.scale = mobile ? .66 : Math.min(1.25,w/980);
        this.x = (mobile ? w*.40 : w*.255) + 6*Math.sin(t*.53) - (1-ease(Math.min(1,p*1.6)))*(.55*w+150);
        this.y = (mobile ? 89 : h*.51) + 5*Math.sin(t*.86);
        if (!returning && this.progress > .9) this.origin = {x:100,y:h/2-15};
        const reveal = Math.min(1,Math.max(0,(p-.64)/.36));
        this.panel.style.opacity = reveal;
        this.panel.inert = reveal < .5;
        const blend = ease(p);
        ship.x = this.origin.x*(1-blend) + ((mobile?w*.4:w*.255)+6*Math.sin(t*.53)+77*this.scale-5)*blend;
        ship.y = this.origin.y*(1-blend) + (this.y-15)*blend;
        ship.targetY = ship.y;
        const label = ship.moored ? 'Docked' : returning ? 'Docking…' : 'Departing';
        if (this.status.textContent !== label) this.status.textContent = label;
    }

    draw(now) {
        if (!this.progress) return;
        const c = this.scene.ctx, s = this.scale, t = now/1000;
        c.save();
        c.translate(this.x,this.y);
        c.scale(s,s);
        const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(x,y,w,h); };
        const disc = (x,y,r,color) => {
            c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=color; c.fill();
        };
        const steel='#8395ab', light='#c3d2e0', dark='#41546a', blue='#4682b4';
        // Rotating habitation wheel behind the service spine.
        c.save();
        c.rotate(t*.095);
        for (let i=0;i<8;i++) {
            rect(-3,-68,6,68,dark);
            rect(-1,-68,2,68,steel);
            c.rotate(Math.PI/4);
        }
        for(const [radius,weight,color] of [[65,14,dark],[65,9,steel],[68,2,light]]) {
            c.beginPath(); c.arc(0,0,radius,0,Math.PI*2);
            c.strokeStyle=color; c.lineWidth=weight; c.stroke();
        }
        for (let i=0;i<16;i++) {
            rect(-6,-70,12,10,dark);
            rect(-4,-68,8,4,i%4?'#a1deff':'#ffce87');
            c.rotate(Math.PI/8);
        }
        c.restore();
        rect(-9,-98,18,196,steel);
        rect(-5,-98,4,196,light);
        for(const sign of [-1,1]) {
            c.save(); c.scale(1,sign);
            rect(-13,70,26,28,dark); rect(-11,74,22,18,light);
            rect(-108,81,210,4,steel);
            for(const x of [-111,20]) {
                rect(x,69,90,29,steel);
                for(let i=0;i<8;i++) for(let j=0;j<3;j++)
                    rect(x+2+11*i,71+j*9,10,8,j===0?'#315887':'#1c3659');
            }
            disc(0,102,3,Math.sin(t*3)>0?'#ff8b67':'#672b21');
            c.restore();
        }
        rect(-92,-12,170,24,dark);
        rect(-90,-10,164,11,light);
        for(let i=-78;i<=76;i+=15) rect(i,-14,5,28,steel);
        disc(0,0,32,dark); disc(0,-2,28,light); disc(0,0,22,steel);
        disc(0,0,16,dark); disc(0,0,11,blue); disc(-3,-4,5,'#9ccbea');
        rect(74,-15,4,30,light);
        rect(76,-12,3,5,'#88ffbb'); rect(76,7,3,5,'#88ffbb');
        c.restore();

        if (this.progress < .6 || this.panel.parentElement.hidden) return;
        const r = this.panel.getBoundingClientRect(), mobile = innerWidth<=760;
        const x = this.x + (mobile?0:68*s), y = this.y + (mobile?102:-34)*s;
        const g = c.createLinearGradient(x,y,mobile?x:r.left,mobile?r.top:y);
        g.addColorStop(0,'#83deff80'); g.addColorStop(1,'#68bdff0d');
        c.save();
        c.globalAlpha = (this.progress-.6)*2.5;
        c.beginPath(); c.moveTo(x,y); c.lineTo(r.left,r.top+scrollY);
        c.lineTo(mobile?r.right:r.left,(mobile?r.top:r.bottom)+scrollY);
        c.closePath(); c.fillStyle=g; c.fill();
        c.strokeStyle='#93dbff48'; c.lineWidth=1; c.stroke();
        c.shadowBlur=12; c.shadowColor='#69d9ff'; disc(x,y,4,'#d7faff');
        c.restore();
    }
}

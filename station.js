// The sky and planet are painted once per viewport. The machinery below is
// drawn in local units, with the origin on the end of the docking bridge.
window.drawDock = (() => {
    let sky, width, height, density;
    let ctx;
    const tau = 2 * Math.PI;
    const box = (color,x,y,w,h) => {
        ctx.fillStyle = color;
        ctx.fillRect(x,y,w,h);
    };
    function oval(color,x,y,w,h) {
        ctx.beginPath();
        ctx.ellipse(x,y,w,h,0,0,tau);
        ctx.fillStyle = color;
        ctx.fill();
    }
    function shape(color,...points) {
        ctx.beginPath();
        for (let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }
    function stops(gradient,colors) {
        colors.forEach((c,i) => gradient.addColorStop(i/(colors.length-1),c));
        return gradient;
    }
    function vertical(y,h,...colors) {
        return stops(ctx.createLinearGradient(0,y,0,y+h),colors);
    }
    function glow(x,y,r,color) {
        oval(stops(ctx.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']),x,y,r,r);
    }
    function paintSky(w,h,sceneHeight) {
        let seed = 127;
        const random = () => (seed = seed * 16807 % 2147483647)/2147483647;
        box(vertical(0,h,'#030815','#0a1a31','#020710'),0,0,w,h);
        for(let i=0;i<110;i++) {
            const x=random()*w;
            glow(x,sceneHeight*(.63-.77*x/w+random()*.32),w*(.04+random()*.25),
                i%4 ? '#29769e0c' : '#8174d016');
        }
        for(let i=0;i<w*h/580;i++) {
            const x=random()*w, y=random()*h, r=.25+random()**6*1.14;
            ctx.globalAlpha=.22+random()*.78;
            if(r>1.3) {
                glow(x,y,13,'#6ebeff91');
                box('#adeeff88',x-4,y-.3,8,.6);
                box('#adeeff88',x-.3,y-5,.6,10);
            }
            oval(i%6?'#ccedff':'#ffce94',x,y,r,r);
        }
        ctx.globalAlpha=1;
        // Crescent moon
        const mx=w*(w<=760?.73:.419), my=sceneHeight*.22, mr=Math.min(w,sceneHeight)*.041;
        glow(mx,my,mr*2,'#92cfff44');
        oval(vertical(my-mr,2*mr,'#e1faff','#709aae','#263752'),mx,my,mr,mr);
        oval('#102037',mx-mr*.17,my+mr*.14,mr*.93,mr*.93);

        // A low orbit at sunrise. Clip the cloud bands to the planet.
        ctx.save();
        ctx.translate(w*.44,sceneHeight*.74);
        ctx.rotate(-.16);
        const R=w*1.24;
        const atmosphere=ctx.createRadialGradient(0,R,R*.85,0,R,R*1.11);
        for(const [offset,c] of [[0,'#09162a'],[.46,'#115992'],[.56,'#62c9ff'],
            [.575,'#e8ffff'],[.59,'#3bb9ffad'],[.7,'#198bff40'],[1,'#117fff00']])
            atmosphere.addColorStop(offset,c);
        oval(atmosphere,0,R,R*1.11,R*1.11);
        ctx.beginPath();
        ctx.arc(0,R,R,0,tau);
        ctx.clip();
        for(let i=0;i<380;i++) {
            const x=(random()-.5)*w*1.2, y=random()*sceneHeight*.38;
            ctx.globalAlpha=.025+random()*.09;
            for(let j=0;j<20;j++) {
                oval(i%3?'#aeedff':'#082143',x+random()*w*.066,y+random()*w*.014,w*.023*random(),.4+random()*w*.003);
            }
        }
        ctx.globalAlpha=1;
        box(vertical(0,sceneHeight*.31,'#03102200','#04122bc9','#030913'),-w,0,w*2,h*2);
        ctx.restore();
    }
    const alloy = (y,h) => vertical(y,h,'#e9ffff','#839fb0','#31475e','#122237','#071122','#3a677b');
    const ink='#071221', gold='#ffa343', ice='#84ffff';
    function station(time) {
        ctx.save();
        ctx.translate(-203,0);
        ctx.rotate(-.11);
        // Foreshortened rotating habitat ring, with illuminated cabin decks.
        for(let i=-21;i<=0;i+=7) {
            ctx.beginPath();
            ctx.ellipse(i,0,141,303,0,0,tau);
            ctx.strokeStyle=i===0?'#66859b':'#142337';
            ctx.lineWidth=i===0?29:37;
            ctx.stroke();
        }
        ctx.save();
        ctx.scale(141/303,1);
        ctx.rotate(time*.018);
        for(let i=0;i<108;i++) {
            ctx.rotate(tau/108);
            if(i%18===0) {
                box('#334960',0,-11,310,22);
                box('#14243b',0,-8,310,12);
            }
            box(i%9?'#17283d':'#e19a56',288,-8,31,16);
            box(i%4?ice:'#ffcd8b',307,-5,4,10);
            box('#96b7bf',316,-6,3,12);
            box('#53677a',287,-6,7,12);
        }
        ctx.restore();
        // Backbone, platforms and arrays
        box('#223349',-32,-369,64,738);
        for(const side of [-1,1]) {
            ctx.save();
            ctx.scale(1,side);
            box('#8eafbe',0,192,209,8);
            for(let i=0;i<5;i++) {
                const x=58+i*33;
                box('#597d96',x,148,31,99);
                box('#13284b',x+1,149,29,97);
                for(let j=0;j<12;j++) box('#395781',x+1,150+j*8,29,1);
                box('#597da5',x+15,149,1,97);
            }
            for(let i=0;i<7;i++) {
                const y=66+i*40, r=i%3?43:53;
                box(stops(ctx.createLinearGradient(-r,0,r,0),[ink,'#203349','#91afbd','#36475d']),-r,y,2*r,35);
                box('#121e2f',-r,y+4,r*2,9);
                for(let j=0;j<8;j++) box(j%3?ice:gold,-r+6+j*r*.23,y+6,5,3);
            }
            box('#afcad2',0,350,2,47);
            glow(1,397,15,'#ff7b3288');
            oval('#ffb159',1,397,2,2);
            ctx.restore();
        }
        ctx.restore();
        box(alloy(-79,158),-354,-79,252,158);
        box(alloy(-43,86),-112,-43,111,86);
        for(let i=-337;i<0;i+=14) {
            const r=i<-107?79:44;
            box('#06102299',i,-r,4,r*2);
            box('#b2ecff88',i,-r,1,r*2);
        }
        for(const [x,r] of [[-277,96],[-132,86],[-45,55],[-14,61]]) {
            box(alloy(-r,r*2),x,-r,22,r*2);
            box(ink,x+4,-r,14,r*2);
            for(let y=-r+9;y<r;y+=17) box(ice,x+7,y,8,4);
        }
        box('#102339',-253,-29,120,58);
        ctx.fillStyle='#cee6ee';
        ctx.font='bold 34px monospace';
        ctx.fillText('OS-07',-244,11);
        for(const y of [-61,61]) glow(-4,y,20,'#ffac49c0');
    }
    function shuttle(t,launch) {
        for(const side of [-1,1]) {
            ctx.save();
            ctx.scale(1,side);
            shape('#273e56',38,27,6,109,66,103,198,28);
            shape(side<0?'#dceef2':'#8baabc',42,27,13,103,62,97,190,28);
            shape(gold,39,89,29,100,58,97,115,61);
            box(alloy(52,36),40,52,84,36);
            shape(alloy(52,36),123,52,149,67,149,75,123,88);
            box(ink,27,55,17,30);
            box(gold,48,53,7,33);
            const length=launch*(175+15*Math.sin(t*35));
            shape('#39bfffac',28,56,28-length,70,28,84);
            shape('#daffff',28,59,28-length*.67,70,28,81);
            box(ice,25,57,4,26);
            glow(26,70,26+launch*55,'#54eaffb5');
            ctx.restore();
        }
        shape(vertical(-54,108,'#ffffff','#cadae0','#8ca8ba','#384e66','#101e33'),
            5,-36,43,-55,187,-49,242,-33,301,-10,311,0,295,15,208,42,61,51,5,35);
        shape('#eef7f7',51,-48,173,-45,208,-33,174,-20,55,-27);
        shape('#385168',5,-35,41,-52,41,48,5,35);
        shape(gold,49,-54,71,-53,71,49,49,50);
        shape('#de7826',49,6,71,6,71,49,49,50);
        shape(ink,178,-19,209,-37,241,-31,289,-10,251,-4,177,-8);
        shape(vertical(-34,25,'#98ffff','#2695b5','#102e4c'),185,-19,210,-34,241,-28,274,-12,248,-9,185,-12);
        shape(ink,218,-35,225,-35,214,-9,209,-9);
        shape('#f9faf3',176,-4,268,-2,299,-8,306,0,281,6,195,9);
        shape(ink,86,20,256,13,213,29,89,36);
        for(let i=0;i<8;i++) box(i<6?ice:gold,97+13*i,24-i*.6,7,5);
        ctx.font='bold 14px monospace';
        ctx.fillStyle=ink;
        ctx.fillText('SPACERIDE',84,0);
        glow(300,0,14,'#beffffa8');
        oval('#fff',300,0,2,2);
        if(Math.sin(t*3)>.72) glow(97,-53,14,'#ff693b');
    }


    // Share the same skyline and vehicle between the berth and flight.
    let orbit;
    function drawOrbit(target) {
        const {width:w, height:h} = target.canvas;
        if (!orbit || orbit.width !== w || orbit.height !== h) {
            orbit = document.createElement('canvas');
            orbit.width = w;
            orbit.height = h;
            ctx = orbit.getContext('2d');
            paintSky(w,h,h);
        }
        target.drawImage(orbit,0,0);
    }
    function drawPlayer(target,x,y,size,time) {
        ctx = target;
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(size/311,size/311);
        shuttle(time,1);
        ctx.restore();
    }
    function drawDock(canvas,seconds,progress=0) {
        const w=canvas.clientWidth, h=canvas.clientHeight;
        if(!w || !h) return;
        const d=Math.min(window.devicePixelRatio || 1,2);
        const mobile=w<=760, sceneHeight=mobile ? h*.32 : h;
        if(width!==w || height!==h || density!==d || !sky) {
            width=w;
            height=h;
            density=d;
            sky=document.createElement('canvas');
            canvas.width=sky.width=Math.round(w*d);
            canvas.height=sky.height=Math.round(h*d);
            ctx=sky.getContext('2d');
            ctx.scale(d,d);
            paintSky(w,h,sceneHeight);
        }
        ctx=canvas.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0);
        ctx.drawImage(sky,0,0);
        ctx.scale(d,d);
        const scale=Math.min(w/(mobile?720:1350),sceneHeight/490);
        const x=Math.min(w*(mobile ? .82 : .465)-311*scale,310*scale);
        ctx.save();
        ctx.translate(x-progress**2*w*.36,sceneHeight*.5+Math.sin(seconds*.68)*3);
        ctx.scale(scale,scale);
        station(seconds);
        ctx.translate(progress**2*w*1.52/scale,-130*progress**2);
        ctx.rotate(-progress*.16);
        shuttle(seconds,Math.min(1,progress*4));
        ctx.restore();
    }
    return Object.assign(drawDock, {drawOrbit, drawPlayer});
})();

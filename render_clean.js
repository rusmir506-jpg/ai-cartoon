// Clean minimal style: full-bleed photo (few photos for the whole video), soft dark veil,
// Tenor Sans text on the lower third, no accent colour. Same CLI as render_arch.js.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const TL = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3], MODE = process.argv[4] || '';
const FPS = 30, DUR = TL.duration; TL.mono = true;
TL.beats.forEach(b => (b.shots || []).forEach(sh => { sh.file = path.resolve(sh.file); }));
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const LOGO = 'file://' + path.resolve(__dirname, 'assets/invoyage_logo.jpg');
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w) => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};src:url('${F}${file}-${s}-${w}-normal.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const css = `${face('TS', 'tenor-sans', 400)}*{margin:0;padding:0;box-sizing:border-box}
html,body{overflow:hidden;background:#0d1114;color:#F5F3EE;font-family:TS,sans-serif}
#stage{position:absolute;left:0;top:0;width:1080px;overflow:hidden;background:#0d1114}
.ph{position:absolute;inset:0;overflow:hidden;display:none}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.88) contrast(1.03) brightness(.9)}
#veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,11,14,.5) 0%,rgba(8,11,14,.05) 24%,rgba(8,11,14,.15) 42%,rgba(8,11,14,.86) 100%);z-index:5}
#wm{position:absolute;left:84px;z-index:6;font-size:26px;letter-spacing:.5em;text-transform:uppercase;color:rgba(245,243,238,.9)}
#bar{position:absolute;left:84px;right:84px;z-index:6;display:flex;gap:10px}
#bar i{flex:1;height:2px;background:rgba(245,243,238,.28);position:relative;overflow:hidden}
#bar i b{position:absolute;left:0;top:0;bottom:0;width:0;background:#F5F3EE}
.tx{position:absolute;left:84px;right:84px;z-index:6;opacity:0}
.k{font-size:24px;letter-spacing:.4em;text-transform:uppercase;color:rgba(245,243,238,.72)}
.t{line-height:1.08;margin-top:26px;letter-spacing:.01em}
.rule{width:72px;height:2px;background:rgba(245,243,238,.8);margin:34px 0 30px}
.s{line-height:1.45;color:rgba(245,243,238,.82)}
#dim{position:absolute;inset:0;background:rgba(8,11,14,.5);z-index:5;opacity:0}
.anim{position:absolute;overflow:visible;z-index:6;opacity:0}
.anim .g{fill:none;stroke:rgba(237,232,220,.72);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.anim .w{fill:none;stroke:#F5F3EE;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
#end{position:absolute;inset:0;background:radial-gradient(ellipse 75% 60% at 50% 45%,#fff 0%,#fbfcfc 45%,#f0f4f5 100%);display:none;z-index:20}
#end img{position:absolute;left:50%;width:1010px;transform:translateX(-50%);mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)}
#etag{position:absolute;left:0;right:0;text-align:center;font-size:50px;line-height:1.3;color:#2c8f97}
`;
const html = '<meta charset="utf-8"><style>' + css + '</style><div id="stage"></div><script>window.TL=' + JSON.stringify(TL) + ';window.LOGO=' + JSON.stringify(LOGO) + ';</script><script>' + fs.readFileSync(path.resolve(__dirname, 'anim_defs.js'), 'utf8') + '</script>';
const logic = `
(function(){
  var clamp=function(x){return Math.min(1,Math.max(0,x));}, o3=function(x){x=clamp(x);return 1-Math.pow(1-x,3);}, sm=function(x){x=clamp(x);return x*x*(3-2*x);};
  var stage=document.getElementById('stage'), groups=[];
  window.build=function(H){
    stage.style.height=H+'px'; stage.innerHTML=''; groups=[];
    var tall=H>1500, N=TL.beats.length, E=TL.end.t0;
    TL.beats.forEach(function(b,i){
      var f=(b.shots||[])[0]?b.shots[0].file:'', g=groups[groups.length-1];
      if(g&&g.file===f){g.t1=(i+1<N)?TL.beats[i+1].t0:E;} else groups.push({file:f,t0:b.t0,t1:(i+1<N)?TL.beats[i+1].t0:E});
    });
    groups.forEach(function(g,k){var d=document.createElement('div');d.className='ph';d.id='g'+k;d.innerHTML='<img src="file://'+g.file+'">';stage.appendChild(d);g.el=d;});
    var dm=document.createElement('div');dm.id='dim';stage.appendChild(dm);var v=document.createElement('div');v.id='veil';stage.appendChild(v);
    var w=document.createElement('div');w.id='wm';w.style.top=(tall?84:50)+'px';w.textContent='InVoyage';stage.appendChild(w);
    var bar=document.createElement('div');bar.id='bar';bar.style.top=(tall?150:100)+'px';
    for(var k=0;k<N-1;k++)bar.innerHTML+='<i><b></b></i>'; stage.appendChild(bar);
    var bot=tall?150:90;
    TL.beats.forEach(function(b,i){
      var c=b.card||{}, d=document.createElement('div'); d.className='tx'; d.id='tx'+i; d.style.bottom=bot+'px';
      if(c.type==='cover'){
        d.innerHTML='<div class="k">'+c.kick+'</div><div class="t" style="font-size:'+(tall?108:84)+'px;text-transform:uppercase;line-height:1.05">'+c.l1.split(' ').join('<br>')+'</div><div class="rule"></div><div class="s" style="font-size:'+(tall?46:36)+'px">'+c.l2+'</div>';
      } else {
        d.innerHTML='<div class="k">'+c.n+' / 0'+(N-1)+'</div><div class="t" style="font-size:'+(tall?(c.name.length>12?84:96):70)+'px">'+c.name+'</div><div class="rule"></div><div class="s" style="font-size:'+(tall?36:28)+'px">'+c.sub+'</div>'+(c.note?'<div class="s" style="font-size:'+(tall?34:26)+'px;margin-top:16px;color:#F5F3EE">'+c.note+'</div>':'')+(c.air!==undefined?'<div class="s" style="font-size:'+(tall?40:30)+'px;margin-top:18px;color:#F5F3EE">днём +'+c.air+'°'+(c.water!==undefined?' · вода +'+c.water+'°':'')+'</div>':'');
      }
      stage.appendChild(d);
      if(c.anim&&window.ANIM[c.anim]){
        var f=tall?1:0.7, sv=document.createElementNS('http://www.w3.org/2000/svg','svg');
        sv.setAttribute('class','anim'); sv.setAttribute('id','an'+i); sv.setAttribute('viewBox','0 0 1080 1080'); sv.setAttribute('width',1080); sv.setAttribute('height',1080);
        sv.innerHTML=window.ANIM[c.anim].svg.replace(/CG,serif/g,'TS,sans-serif').replace(/font-style="italic"/g,'font-style="normal"');
        sv.style.left=((1080-1080*f)/2)+'px'; sv.style.top=(tall?190:90)+'px'; sv.style.transform='scale('+f+')'; sv.style.transformOrigin='0 0';
        stage.appendChild(sv); window.ANIMH.prep(sv);
      }
    });
    var e=document.createElement('div'); e.id='end';
    e.innerHTML='<img src="'+LOGO+'" style="top:'+(H*0.17)+'px"><div id="etag" style="top:'+(H*0.57)+'px">'+TL.end.tag+'</div>'; stage.appendChild(e);
  };
  window.render=function(t,force){
    var N=TL.beats.length, E=TL.end.t0, endOn=t>=E-0.001;
    var en=document.getElementById('end'); en.style.display=endOn?'block':'none'; en.style.opacity=endOn?o3((t-E)/0.6):0;
    groups.forEach(function(g,k){
      var on=t>=g.t0-0.001 && t<g.t1+0.7, el=g.el; el.style.display=on?'block':'none'; if(!on)return;
      el.style.zIndex=k; el.style.opacity=(k>0&&!force)?o3((t-g.t0)/0.7):1;
      var p=force?0.5:clamp((t-g.t0)/Math.max(0.1,g.t1-g.t0));
      el.firstChild.style.transform='scale('+(1+0.12*sm(p))+')';
    });
    var dm=document.getElementById('dim'), dcur=0; TL.beats.forEach(function(b,i){ if(t>=b.t0-0.001) dcur=i; });
    var db=TL.beats[dcur]||{}; dm.style.opacity=(db.card&&db.card.anim)?(force?1:o3((t-db.t0)/0.7)):0;
    var cur=0; TL.beats.forEach(function(b,i){ if(t>=b.t0-0.001) cur=i; });
    var bars=document.querySelectorAll('#bar i b');
    bars.forEach(function(x,i){ var b=TL.beats[i+1]; if(!b){return;} var nx=(i+2<N)?TL.beats[i+2].t0:E; x.style.width=(force?(i+1<=cur?100:0):100*(i+1<cur?1:(i+1===cur?clamp((t-b.t0)/(nx-b.t0)):0)))+'%'; });
    TL.beats.forEach(function(b,i){
      var el=document.getElementById('tx'+i), nx=(i+1<N)?TL.beats[i+1].t0:E, u=force?99:t-b.t0;
      var on=t>=b.t0-0.001 && t<nx+0.4; el.style.display=on?'block':'none'; var sv0=document.getElementById('an'+i); if(sv0&&!on){sv0.style.opacity=0;} if(!on){return;}
      var a=o3((u-0.3)/0.7), out=(!force&&t>nx)?clamp((t-nx)/0.4):0;
      el.style.opacity=a*(1-out); el.style.transform='translateY('+((1-a)*26)+'px)';
      var sv=document.getElementById('an'+i);
      if(sv){ sv.style.opacity=clamp(u/0.4)*(1-out); window.ANIMH.run(sv,u); window.ANIM[(b.card||{}).anim].upd(sv,u); }
    });
  };
})();`;
(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const tmp = path.resolve(path.dirname(OUT), '_clean.html'); fs.writeFileSync(tmp, html);
  const open = async H => {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('file://' + tmp); await p.addScriptTag({ content: logic });
    await p.evaluate(h => build(h), H); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(i => i.complete));
    return p;
  };
  if (MODE === 'frames') {
    const times = TL.beats.map(x => x.t0 + 2.0).concat([TL.end.t0 + 1.5]);
    for (const [H, tag] of [[1920, '916'], [1350, '45']]) {
      const p = await open(H);
      for (let i = 0; i < times.length; i++) {
        await p.evaluate(t => render(t, true), times[i]);
        await p.screenshot({ path: `${OUT}_${String(i + 1).padStart(2, '0')}_${tag}.png` });
      }
      await p.close();
    }
    fs.unlinkSync(tmp); await b.close(); return;
  }
  const p = await open(1920);
  const ffp = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS), OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(FPS * DUR);
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => render(t, false), f / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (!ffp.stdin.write(buf)) await new Promise(r => ffp.stdin.once('drain', r));
  }
  ffp.stdin.end(); await new Promise(r => ffp.on('close', r));
  fs.unlinkSync(tmp); await b.close();
})();

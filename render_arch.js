// "Arch" editorial style: each card is a photo in an arched window on a deep charcoal page,
// serif italic title and a thin gold rule underneath. Same CLI as render_cards.js:
//   node render_arch.js <timeline.json> <out.mp4>
//   node render_arch.js <timeline.json> <out_prefix> frames      (9:16 + 4:5 stills, one per card + end)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const TL = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUT = process.argv[3], MODE = process.argv[4] || '';
const FPS = 30, DUR = TL.duration;
TL.beats.forEach(b => (b.shots || []).forEach(sh => { sh.file = path.resolve(sh.file); }));
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const LOGO = 'file://' + path.resolve(__dirname, 'assets/invoyage_logo.jpg');
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const fonts = face('CG', 'cormorant-garamond', 500) + face('CG', 'cormorant-garamond', 500, 'italic') + face('CG', 'cormorant-garamond', 600) +
  face('MT', 'montserrat', 400) + face('MT', 'montserrat', 500);
const INK = '#F3EEE4', GOLD = '#C9A55C';
const css = `${fonts}*{margin:0;padding:0;box-sizing:border-box}
html,body{overflow:hidden;background:#101418;color:${INK}}
#stage{position:absolute;left:0;top:0;width:1080px;overflow:hidden;background:radial-gradient(ellipse 90% 60% at 50% 38%,#1b2229,#0f1317)}
.sc{position:absolute;inset:0;display:none}
.wm{position:absolute;left:0;right:0;text-align:center;font:italic 500 46px/1 CG;letter-spacing:.02em;color:${INK};opacity:.9}
.arch{position:absolute;left:50%;overflow:hidden;border-radius:999px 999px 0 0;transform:translateX(-50%)}
.arch img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.9) sepia(.1) contrast(1.04) brightness(.96)}
.arch .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.12),rgba(0,0,0,0) 30%,rgba(0,0,0,.28))}
.ring{position:absolute;left:50%;border:1.5px solid rgba(201,165,92,.65);border-radius:999px 999px 0 0;transform:translateX(-50%)}
.txt{position:absolute;left:90px;right:90px;text-align:center}
.k{font:500 24px/1 MT;letter-spacing:.42em;text-transform:uppercase;color:${GOLD};margin-right:-.42em}
.n{font:italic 500 44px/1 CG;color:${GOLD};letter-spacing:.08em}
.t{font:italic 500 96px/1.02 CG;color:${INK}}
.t.big{font-size:132px}
.t2{font:italic 500 62px/1.1 CG;color:${GOLD};margin-top:8px}
.rule{width:84px;height:1.5px;background:${GOLD};margin:30px auto 28px}
.s{font:400 30px/1.42 MT;color:rgba(243,238,228,.76);padding:0 10px}
#end{position:absolute;inset:0;background:radial-gradient(ellipse 75% 60% at 50% 45%,#fff 0%,#fbfcfc 45%,#f0f4f5 100%);display:none}
#end img{position:absolute;left:50%;width:1010px;transform:translateX(-50%);mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)}
#etag{position:absolute;left:0;right:0;text-align:center;font:italic 500 58px/1.28 CG;color:#2c8f97}
`;
const html = '<meta charset="utf-8"><style>' + css + '</style><div id="stage"></div><script>window.TL=' + JSON.stringify(TL) + ';window.LOGO=' + JSON.stringify(LOGO) + ';</script>';

// page logic (runs in the browser). H = canvas height (1920 for video, 1350 for the 4:5 stills).
const logic = `
(function(){
  var clamp=function(x){return Math.min(1,Math.max(0,x));}, o3=function(x){x=clamp(x);return 1-Math.pow(1-x,3);}, sm=function(x){x=clamp(x);return x*x*(3-2*x);};
  var stage=document.getElementById('stage'), H=1920, L={};
  window.build=function(h){
    H=h; stage.style.height=H+'px'; stage.innerHTML='';
    var tall=H>1500;
    L={ wm:tall?96:44, ax:tall?200:96, aw:tall?800:620, ah:tall?1040:690, tx:tall?1330:830 };
    TL.beats.forEach(function(b,i){
      var c=b.card||{}, s=(b.shots||[])[0], el=document.createElement('div'); el.className='sc'; el.id='sc'+i;
      var h='<div class="wm" style="top:'+L.wm+'px">InVoyage</div>';
      h+='<div class="ring" style="top:'+(L.ax-20)+'px;width:'+(L.aw+40)+'px;height:'+(L.ah+20)+'px" id="rg'+i+'"></div>';
      h+='<div class="arch" id="ar'+i+'" style="top:'+L.ax+'px;width:'+L.aw+'px;height:'+L.ah+'px"><img id="im'+i+'" src="file://'+(s?s.file:'')+'" style="object-position:'+(s?s.cx0*100:50)+'% '+(s?s.cy0*100:50)+'%"><div class="sh"></div></div>';
      if(c.type==='cover'){
        h+='<div class="txt" style="top:'+L.tx+'px"><div class="k" id="a'+i+'">'+c.kick+'</div><div class="rule" id="r'+i+'" style="margin:26px auto 24px"></div>'+
           '<div class="t big" id="b'+i+'" style="font-size:'+(tall?Math.min(132,Math.floor(900/(c.l1.length*0.5))):80)+'px">'+c.l1.toLowerCase()+'</div><div class="t2" id="c'+i+'">'+c.l2.toLowerCase()+'</div></div>';
      } else {
        h+='<div class="txt" style="top:'+L.tx+'px"><div class="n" id="a'+i+'">'+c.n+' / 0'+(TL.beats.length-1)+'</div><div class="t" id="b'+i+'" style="margin-top:20px;font-size:'+(tall?(c.name.length>12?104:116):72)+'px">'+c.name+'</div><div class="rule" id="r'+i+'"></div><div class="s" id="c'+i+'" style="font-size:'+(tall?35:27)+'px">'+c.sub+'</div></div>';
      }
      el.innerHTML=h; stage.appendChild(el);
    });
    var e=document.createElement('div'); e.id='end';
    e.innerHTML='<img src="'+LOGO+'" style="top:'+(H*0.17)+'px"><div id="etag" style="top:'+(H*0.57)+'px">'+TL.end.tag+'</div>'; stage.appendChild(e);
  };
  function rv(id,u,d,dy){var e=document.getElementById(id); if(!e)return; var o=o3((u-d)/0.7); e.style.opacity=o; e.style.transform='translateY('+((1-o)*dy)+'px)';}
  window.render=function(t,force){
    var n=TL.beats.length, E=TL.end.t0, endOn=t>=E-0.001;
    document.getElementById('end').style.display=endOn?'block':'none';
    document.getElementById('end').style.opacity=endOn?o3((t-E)/0.6):0;
    TL.beats.forEach(function(b,i){
      var el=document.getElementById('sc'+i), nx=(i+1<n)?TL.beats[i+1].t0:E, on=t>=b.t0-0.001 && t<nx+0.7 && !(endOn&&t>E+0.7);
      el.style.display=on?'block':'none'; if(!on)return;
      var tu=t-b.t0, u=force?99:tu, k=force?0.5:clamp(tu/Math.max(0.1,nx-b.t0));
      el.style.opacity=(i>0&&!force)?o3(tu/0.6):1; el.style.zIndex=i+1;
      var ar=document.getElementById('ar'+i), rg=document.getElementById('rg'+i), z=1+0.10*sm(k);
      document.getElementById('im'+i).style.transform='scale('+z+')';
      var rise=force?1:o3(tu/0.9); ar.style.clipPath='inset('+((1-rise)*45)+'% 0 0 0 round 999px 999px 0 0)'; rg.style.opacity=rise;
      rv('a'+i,u,0.35,14); rv('b'+i,u,0.6,22); rv('r'+i,u,0.9,0); rv('c'+i,u,1.1,16);
    });
  };
})();`;

(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const tmp = path.resolve(path.dirname(OUT), '_arch.html');
  fs.writeFileSync(tmp, html);
  const open = async H => {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('file://' + tmp);
    await p.addScriptTag({ content: logic });
    await p.evaluate(h => build(h), H);
    await p.evaluate(() => document.fonts.ready);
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

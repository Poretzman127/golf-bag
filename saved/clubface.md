# Clubface section (removed Dec 27, 2026)

The closed / square / open section: ball flight from above, height from the side, and a note for each club.

The last full page that had it is commit `69b66e4`. To see it: `git show 69b66e4:index.html`, or https://github.com/Poretzman127/golf-bag/blob/69b66e43ccc53047c2347f7d79e251e1daebf647/index.html

To put it back in `index.html`:

1. **HTML:** after the Grip block, inside `<section class="wash"><div class="in two">`:
```html
<div><h2>Clubface</h2><div class="seg" id="faceS"></div><div id="above"></div><h3 id="faceT"></h3><p id="faceP"></p><div id="side"></div></div>
```
2. **CSS:** next to the `#hand-svg` rules:
```css
#above svg{max-width:300px;margin:auto;border-radius:10px}#side svg{max-width:420px;margin:auto}
```
3. **Text and sizes:** above `const G={`:
```js
// open | square | closed, with {R}/{L} swapped for left-handers
const F={
driver:'Starts {R} and curves more {R}: the slice. Biggest curve in the bag because there is so little loft. Costs distance.|What you want at impact. Straightest and longest.|Starts {L} and curves {L}: the hook. Flies lower and runs. A tiny bit closed to your swing path gives a draw.',
wood:'Drifts {R}, floats higher and lands short.|Best default, especially off the grass.|Goes {L} and low. Off the ground it can be hard to get airborne.',
hybrid:'Leaks {R} and flies higher. A slightly open face can help from thick rough, where grass shuts the club.|Best default. Check it, since some hybrids look closed.|Turns {L} fast. The common hybrid miss.',
long:'Weak shot {R}, high and well short.|Use this. Long irons punish face errors.|Low and {L}, and tough to get airborne.',
mid:'Fades {R} and comes up short.|Your stock shot.|Draws or pulls {L}, lower, with more run. Can feel long.',
short:'Higher, a bit {R}, and short. Less curve than a long club.|Your stock shot.|Pulls {L} and flies lower. Loft limits the curve, but not the pull.',
wedge:'Higher, softer, shorter. Exposes the rounded sole so it glides. Use it over a bunker, to a tight pin or from sand.|Default for full shots and basic pitches.|Lower with more run. The front edge can dig, so save it for slow greens or a buried lie in sand.',
putter:'Ball starts {R} of your line.|Ball starts on your line.|Ball starts {L} of your line.',
chip:'Pops up higher and rolls less. Fine with a tight pin.|The default. Predictable roll.|Comes out low and runs more, but digs easily.',
pitch:'Higher and softer, and the sole glides. Swing a bit bigger.|The default with room to roll.|Low and running. Rarely what you want here.',
flop:'This is the shot. More open means higher and shorter. Aim your body a little {L} to offset it.|Just a normal high pitch.|Kills the shot: takes off the loft and digs.',
bunker:'The default in good sand. Adds loft and helps the club splash instead of dig.|OK for longer bunker shots or firm sand.|For a buried ball: it digs under it. Expects lots of roll.',
punch:'Adds height, so avoid it.|The default. Ball back and hands ahead keep it low.|Even lower, turning {L}. Useful to bend around a tree.'};
F.bunker=F.bunker.replace('Expects','Expect');
const KV={driver:1,wood:.85,hybrid:.7,long:.65,mid:.5,short:.35,wedge:.18,putter:0}, HT={driver:52,wood:50,hybrid:54,long:50,mid:58,short:64,wedge:70,chip:22,pitch:50,flop:78,bunker:60,punch:26};
```
4. **Drawing:** above `const seg=`:
```js
function faceDraw(){const c=cur(),k=key(c),kv=c.kind==='shot'?(c.id==='punch'?.5:.12):KV[c.kind],sg=lefty()?-1:1,P=c.kind==='putter';
 const curve=f=>{const d=f*sg;return P?`M150 262L${150+d*52} 60`:`M150 262C${150+d*22} 190 ${150+d*(34+26*kv)} 120 ${150+d*(40+76*kv)} 62`};
 const kd=c.kind==='shot'?'wedge':c.kind,hd=kd==='driver'?'<path d="M-32 0Q-36 40 -4 44T34 14Q35 3 30 0Z" fill="#20262b"/>':kd==='wood'||kd==='hybrid'?'<path d="M-26 0Q-28 26 -2 28T28 10Q28 2 25 0Z" fill="#20262b"/>':P?'<rect x="-28" y="0" width="56" height="14" rx="2" fill="#59656d"/>':'<path d="M-26 0H26Q30 6 26 11L-26 7Z" fill="#c9d1d6" stroke="#59656d"/>';
 $('above').innerHTML=`<svg viewBox="0 0 300 330" role="img" aria-label="Ball flight from above"><rect width="300" height="330" fill="var(--turf)"/><path d="M96 0H204V330H96Z" fill="var(--turf2)"/><path d="M150 262V46" stroke="#fff" stroke-width="2" stroke-dasharray="3 7"/><path d="M150 46V14l20 7l-20 8" fill="#e2412e" stroke="#fff" stroke-width="2"/>
 ${[-1,0,1].filter(f=>f!==face).map(f=>`<path d="${curve(f)}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>`).join('')}<path d="${curve(face)}" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>
 <g transform="translate(150 274) rotate(${face*18*sg}) scale(${sg} 1)"><path d="M-26 6L-58 32" stroke="#39444a" stroke-width="5"/>${hd}<path d="M-26 0H26" stroke="#ffd23f" stroke-width="3"/></g><circle cx="150" cy="264" r="7" fill="#fff" stroke="#2a3439"/>
 <text x="${lefty()?292:8}" y="322" text-anchor="${lefty()?'end':'start'}" fill="#fff">You stand here</text></svg>`;
 if(P){$('side').innerHTML='';return}
 const H=HT[k],arc=[[1,170,1.35,'Open'],[0,222,1,'Square'],[-1,276,.6,'Closed']];
 $('side').innerHTML=`<svg viewBox="0 0 330 150" role="img" aria-label="Height compared: open is higher and shorter, closed is lower and longer"><path d="M10 124H320" stroke="currentColor" stroke-width="2"/>${arc.map(([f,w,h,n])=>`<path d="M16 122Q${16+w*.62} ${122-H*h*2.05*.72} ${16+w} 122" fill="none" stroke="${f===face?'var(--red)':'var(--soft)'}" stroke-width="${f===face?5:2}"/><text x="${16+w}" y="143" text-anchor="middle" fill="${f===face?'var(--red)':'currentColor'}">${n}</text>`).join('')}</svg>`}
```
5. **Wiring:**
   - Add `face=0` to the `let S=...` line.
   - In `render()`, call `faceDraw()` after `handDraw()` and add:
```js
seg('faceS',[[-1,'Closed'],[0,'Square'],[1,'Open']],face);
$('faceT').textContent=['Closed: face points '+rl('{L}'),'Square: face points at the target','Open: face points '+rl('{R}')][face+1];$('faceP').textContent=rl(F[k].split('|')[1-face]);
```
   - Next to the `gripS` click handler, add:
```js
$('faceS').onclick=e=>{if(e.target.dataset.v){face=+e.target.dataset.v;render()}};
```
   - So the grip buttons and club changes move the face too, add this above `pickClub`, then set `face=lean()` before `render()` in both places:
```js
// A weak grip tends to open the face, a strong one to close it. Flops and bunker shots start open anyway
const lean=()=>sel==='flop'||sel==='bunker'?1:-grip;
```

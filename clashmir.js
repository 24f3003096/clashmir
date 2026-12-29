// Clashmir UI layer: haptics, press feedback, menu HUD, settings, local profile.
// It only reads game state and calls the game's own down()/up()/screen_().
(()=>{
const load=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch{return{...d}}},
 save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},
 P0={displayName:'',wins:0,matches:0,kos:0,winStreak:0,favoriteFighter:'',xp:0,used:{}},
 S0={hapticsEnabled:true,joystick:true,size:1,opacity:1};
let P=load('clashmir_profile',P0),S=load('clashmir_settings',S0);
window.triggerHaptic=p=>{try{if(S.hapticsEnabled&&navigator.vibrate)navigator.vibrate(p)}catch{}};
const flash=(el,c)=>{el.style.setProperty('--fx',c);el.classList.remove('press');void el.offsetWidth;el.classList.add('press')};

// ---- controls ----
const MAP={bSpace:[15,'#fff'],bKeyJ:[20,'#ffe27a'],bKeyK:[40,'#ff7a30'],bKeyE:[[30,25,55],'#7ae8ff'],bKeyL:[30,'#d79bff'],bShiftLeft:[10,'#fff'],rm:[20,'#ffdf6d'],ex:[20,'#ffc848']};
addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;const m=MAP[b.id];if(m){triggerHaptic(m[0]);flash(b,m[1])}},true);
let dirs='';const tick=()=>{const now=['A','D','W','S'].filter(c=>held['Key'+c]).join('');if([...now].some(c=>!dirs.includes(c)))triggerHaptic(10);dirs=now};
for(const t of['pointerdown','pointermove','pointerup','pointercancel'])$('j').addEventListener(t,tick);
const pad=[['◀','KeyA',0,13],['▶','KeyD',26,13],['▲','KeyW',13,26],['▼','KeyS',13,0]].map(([txt,code,x,y])=>{
 const b=document.createElement('button');b.textContent=txt;b.style.cssText=`left:calc(env(safe-area-inset-left) + var(--u)*${x+3});bottom:calc(var(--u)*${y+4});width:calc(var(--u)*13);height:calc(var(--u)*13)`;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(code);triggerHaptic(10);flash(b,'#fff')};
 b.onpointerup=b.onpointercancel=()=>up(code);$('t').append(b);return b});
function apply(){$('j').style.display=S.joystick?'':'none';pad.forEach(b=>b.style.display=S.joystick?'none':'');
 $('t').style.setProperty('--ts',S.size);$('t').style.setProperty('--to',S.opacity);$('hn')&&P.displayName&&($('hn').value=P.displayName)}

// ---- modals ----
const M=document.createElement('div');M.id='cm';M.hidden=true;M.innerHTML='<div><button id=cx aria-label=Close>✕</button><h3></h3><section></section></div>';document.body.append(M);
let resume=false;const close=()=>{M.hidden=true;delete drafts.profile;if(resume){paused=false;resume=false}};
M.onclick=e=>{if(e.target==M||e.target.id=='cx')close()};
const open=(title,html,cls)=>{M.className=cls||'';M.querySelector('#cx').title='Close';M.querySelector('h3').textContent=title;M.querySelector('section').innerHTML=html;M.hidden=false};
const rank=()=>P.xp>=1500?'Valley Champion':P.xp>=700?'Valley Guard':P.xp>=250?'Blade':'Novice';
const nextXP=()=>[250,700,1500].find(n=>n>P.xp)||P.xp||1;
// image modals: a = art aspect ratio, x/y = where the painted close button starts
// each board sits low in its art (crown and ribbon on top), so centre the board, not the picture.
// [sideways nudge, upward shift, tallest art as % of screen height that still fits after the shift]
const FIT={player_profile_modal:['0%','-7.4%',83],about_clashmir_modal:['0%','-5.1%',86],settings_panel:['1.4%','-3.4%',89],audio_panel:['0%','0%',94],exit_confirm:['.9%','-13.9%',75]};
const paint=(title,file,a,x,y,html)=>{open(title,html,'paint');const[dx,dy,k]=FIT[file.split('.')[0]];M.style.setProperty('--dx',dx);M.style.setProperty('--dy',dy);M.style.setProperty('--k',k);for(const[k,v]of[['--art',`url(assets/images/${file})`],['--a',a],['--xl',x],['--xt',y]])M.style.setProperty(k,v)};
function profile(){const next=nextXP(),at=(cls,l,t)=>`<p class="f ${cls}" style="left:${l}%${t?';top:'+t+'%':''}">`;
 paint('Player Profile','player_profile_modal.png',1875/1317,'90.9%','12%',`<p class="f rk">${rank()}</p><div class=xpbar role=progressbar aria-valuemin=0 aria-valuemax=${next} aria-valuenow=${P.xp} style="--p:${Math.min(100,P.xp/next*100)}%"><i></i></div><p class="f xpt">${P.xp} / ${next} XP</p><div class=nmbox></div>${at('st',16.3)}<span class=sr>Wins: </span>${P.wins}</p>${at('st',28.6)}<span class=sr>Matches: </span>${P.matches}</p>${at('st',44.4)}<span class=sr>KOs: </span>${P.kos}</p>${at('st',55.8)}<span class=sr>Win Streak: </span>${P.winStreak}</p>${at('st',73.6)}<span class=sr>Favourite: </span><span id=fav></span></p>`);
 $('fav').textContent=P.favoriteFighter||'None yet';
 M.querySelector('.nmbox').append(nameWidget('profile'))}

// ---- settings and audio cards (the hidden #audio panel stays the single owner of volume state) ----
const I=d=>`<svg viewBox="0 0 24 24" aria-hidden=true><path d="${d}"/></svg>`,
 NOTE='M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',SPK='M4 9h4l5-4v14l-5-4H4zM16 9q2 3 0 6M19 6q4 6 0 12',
 VOI='M4 5h16v11H11l-5 4v-4H4zM8 10h8',VIB='M8 4h8v16H8zM4 8v8M20 8v8',PAD='M6 8h12l3 10-3 1-3-4H9l-3 4-3-1zM8 10v4M6 12h4M16 11h.1',
 SIZE='M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',OPA='M12 3q7 8 7 12a7 7 0 0 1-14 0q0-4 7-12';
const rows=()=>[...document.querySelectorAll('#audio>div>div')],part=(i,q)=>rows()[i].querySelector(q),isOn=i=>part(i,'button').textContent.endsWith('on');
const fill=r=>r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');
const NOTEKNOB=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36"><g fill="#f3c45a" stroke="#6b4a10" stroke-width="1.6" stroke-linejoin="round"><path d="M13 3h4c1 6 9 7 9 15-2-4-5-5-9-6v17c0 8-15 8-15 1 0-5 6-7 11-5z"/></g></svg>')}")`;
const slider=(id,label,min,max,l,w,y)=>`<input type=range class=pv id=${id} aria-label="${label}" min=${min} max=${max} step=.05 style="left:${l}%;width:${w}%;top:${y}%;transform:translateY(-50%)">`;
const persist=()=>{S.audio=rows().map((r,i)=>({v:+part(i,'input').value,on:isOn(i)}));save('clashmir_settings',S)};
const muted=()=>document.querySelectorAll('[aria-label=Music],[aria-label=Sound]').forEach(b=>b.classList.toggle('muted',!isOn(0)));
function bindVol(el,i){el.value=part(i,'input').value;fill(el);el.oninput=()=>{part(i,'input').value=el.value;part(i,'input').dispatchEvent(new Event('input'));fill(el);persist()}}
const hold=()=>{if(run&&mode=='cpu'&&!paused){paused=true;resume=true}};
const swShow=(t,i)=>{t.textContent=isOn(i)?'ON':'OFF';t.setAttribute('aria-pressed',isOn(i))};
function bindSwitch(t,i){swShow(t,i);t.onclick=()=>{part(i,'button').click();swShow(t,i);persist();muted();triggerHaptic(15)}}
function audioCard(){hold();paint('Audio Settings','audio_panel.png',1812/1157,'1.2%','2.6%',['Music','SFX','Voice'].map((n,i)=>slider('a'+i,n+' volume',0,1,23.3,46.3,[31,55,79][i])+`<button class=sw id=t${i} aria-label="${n}" style="left:74%;top:${[24.5,48.5,72.5][i]}%"></button>`).join(''));
 M.style.setProperty('--note',NOTEKNOB);[0,1,2].forEach(i=>{bindVol($('a'+i),i);bindSwitch($('t'+i),i)})}
function settings(){paint('Settings','settings_panel.png',1602/1309,'89.9%','7.1%',slider('mv0','Music volume',0,1,38.4,33,29.8)+'<button class=sw id=mt aria-label=Music></button>'+slider('mv1','SFX volume',0,1,36.6,34.8,38.5)+'<button class=pill id=sh style="left:12.5%;width:29.9%"></button><button class=pill id=sl style="left:44.4%;width:41.4%"></button>'+slider('sz','Button size',.85,1.15,43.8,34.7,62.9)+slider('so','Button opacity',.4,1,47.3,34.9,71.7)+'<button id=sr>Reset Progress</button>');
 M.style.setProperty('--note',NOTEKNOB);bindVol($('mv0'),0);bindVol($('mv1'),1);bindSwitch($('mt'),0);
 const store=()=>{save('clashmir_settings',S);apply()},label=()=>{$('sh').innerHTML=I(VIB)+'Haptics: '+(S.hapticsEnabled?'On':'Off');$('sh').setAttribute('aria-pressed',S.hapticsEnabled);$('sl').innerHTML=I(PAD)+'Controls: '+(S.joystick?'Joystick':'Buttons');$('sl').setAttribute('aria-pressed',true)};
 $('sh').onclick=()=>{S.hapticsEnabled=!S.hapticsEnabled;store();label();triggerHaptic(20)};
 $('sl').onclick=()=>{S.joystick=!S.joystick;store();label()};
 for(const[id,k]of[['sz','size'],['so','opacity']]){const el=$(id);el.value=S[k];fill(el);el.oninput=()=>{S[k]=+el.value;fill(el);store()}}
 $('sr').onclick=e=>{const b=e.currentTarget;if(b.dataset.ok){P={...P0,used:{},displayName:P.displayName};save('clashmir_profile',P);memLevel=1;try{localStorage.removeItem(LK)}catch{}updateLevelDenoter();b.textContent='Progress reset'}else{b.dataset.ok=1;b.textContent='Are you sure? Tap again'}};
 label()}
function music(){triggerHaptic(15);audioCard()}
document.querySelector('#audio>button').onclick=audioCard;
$('ex').textContent='Exit';
const about=()=>paint('About Clashmir','about_clashmir_modal.png',2254/1269,'91.2%','7.6%',`<div class=sr><h4>How to Play</h4><p>Move: Joystick / A D. Jump (x2): Space. Light: J. Heavy: K. Throw: L. Special: E (when charged). Dodge: Shift.</p><h4>Lore</h4><p>A celebration of Kashmir's crafts, folklore and music.</p><h4>Credits &amp; Version</h4><p>Created by Mueed Nisar. Clashmir v1.0. Privacy Policy: coming soon.</p></div>`);
const leaveApp=()=>{paint('Exit Clashmir?','exit_confirm.png',1490/987,'90.8%','26.3%','<p class=sr>Are you sure you want to leave the valley? Your progress has been saved.</p><p class=msg id=em role=status></p><button class=hit id=es aria-label=Stay style="left:13.8%"></button><button class=hit id=ey aria-label="Exit game" style="left:52.2%"></button>');
 $('es').onclick=close;$('ey').onclick=()=>{window.close();$('em').textContent='Close the app from your phone’s app switcher'}};

// ---- player name ----
const valid=n=>n.trim().length>=2&&n.trim().length<=16;
window.playerName=()=>P.displayName||'Player';
const drafts={};
function setName(n){P.displayName=n;save('clashmir_profile',P);apply();if(!$('lob').hidden)renamed()}
window.nameWidget=function(key){const box=document.createElement('span');box.className='nmw';
 const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text||'';return e};
 const view=()=>{const n=el('button','nmv',playerName()),b=el('button','ned','✏️ Edit');n.onclick=b.onclick=()=>{drafts[key]=P.displayName;edit()};box.replaceChildren(n,b)};
 const edit=()=>{const i=el('input',''),ok=el('button','nok','✓ OK');i.value=drafts[key];i.maxLength=16;i.setAttribute('aria-label','Your name');i.enterKeyHint='done';
  const done=()=>{const n=i.value.trim();if(!valid(n)){i.setCustomValidity('Use 2 to 16 characters.');i.reportValidity();return}delete drafts[key];triggerHaptic(20);setName(n);view()};
  i.oninput=()=>{drafts[key]=i.value;i.setCustomValidity('')};ok.onclick=done;
  i.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')done();if(e.key=='Escape'){delete drafts[key];view()}};
  box.replaceChildren(i,ok);queueMicrotask(()=>i.focus())};
 key in drafts?edit():view();return box};
const NM=document.createElement('div');NM.id='namebox';NM.hidden=true;
NM.innerHTML=`<div role=dialog aria-modal=true aria-label="Enter your name"><img src="assets/images/name_entry_modal.png" alt=""><input id=wn type=text maxlength=16 placeholder="Your name..." aria-label="Your name" autocomplete=nickname enterkeyhint=go><p id=we role=alert></p><button id=wc aria-label=Continue></button></div>`;
document.body.append(NM);
const submitName=()=>{const n=$('wn').value.trim();if(!valid(n)){$('we').textContent=n?'Use 2 to 16 characters.':'Please enter a name.';return}
 P.displayName=n;save('clashmir_profile',P);apply();triggerHaptic(20);$('wn').blur();NM.hidden=true;screen_('title')};
$('wc').onpointerdown=e=>{e.preventDefault();flash($('wc'),'#8dff7a')};$('wc').onclick=submitName;
$('wn').onkeydown=e=>{if(e.key=='Enter')submitName();if(e.key=='Escape')NM.hidden=true};
NM.onclick=e=>{if(e.target==NM)NM.hidden=true};
function askName(){$('we').textContent='';NM.hidden=false;if(!touch)$('wn').focus()}
$('ps').onclick=()=>valid(P.displayName)?screen_('title'):askName();

// ---- invisible hotspots over the painted buttons (left, top, width, height in %) ----
const spot=(screen,label,x,y,w,h,fn)=>{const b=document.createElement('button');b.setAttribute('aria-label',label);b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
 b.onpointerdown=()=>{triggerHaptic(15);flash(b,'#ffd060')};b.onclick=()=>fn(b);$(screen).querySelector('.art').append(b)};
spot('start','Profile',.6,1.2,22,9.6,profile);spot('start','Settings',94,2,5,8,settings);spot('start','Music',94,11,5,8,music);
spot('start','Exit',1,90,5,9,leaveApp);spot('start','About',94,90,5,9,about);
spot('title','Back',2,3,9,8,()=>screen_('start'));spot('title','Settings',90,3,4.5,8,settings);spot('title','Sound',94.7,3,4.5,8,music);
$('ps').addEventListener('pointerdown',()=>{triggerHaptic(20);flash($('ps'),'#ffd060')});
$('pa').addEventListener('click',()=>{if(mode=='cpu'&&paused){resume=true;settings()}});

// ---- stats, hit and KO haptics ----
const win0=victory;victory=function(r){if(run){const o=r.list[me],won=r.w==me;let gain=0;if(o){const n=nm(o.id);P.matches++;P.kos+=o.ko;gain=20+10*o.ko+(won?50:0);P.xp+=gain;
 P.wins+=won;P.winStreak=won?P.winStreak+1:0;P.used[n]=(P.used[n]||0)+1;P.favoriteFighter=Object.keys(P.used).sort((a,b)=>P.used[b]-P.used[a])[0];save('clashmir_profile',P)}
 window.matchXP={gain,xp:P.xp,next:nextXP(),rank:rank()};if(won){advanceLevel();triggerHaptic([50,40,80])}}win0(r)};
let last=null;setInterval(()=>{const o=run&&f[me];if(!o){last=null;return}if(last){if(o.ko>last.ko)triggerHaptic([50,40,80]);else if(o.dmg>last.dmg)triggerHaptic(35)}last={dmg:o.dmg,ko:o.ko}},50);
// ---- level badge (sits over the painted level plate on the start screen) ----
const LK='clashmir_level',getLevel=()=>{try{const n=parseInt(localStorage.getItem(LK),10);return n>0?n:memLevel}catch{return memLevel}};
let memLevel=1;
const badge=document.createElement('div');badge.id='lvl';badge.innerHTML='<b></b><span></span>';$('start').querySelector('.art').append(badge);
window.updateLevelDenoter=()=>{const n=getLevel(),[num,label]=badge.children;num.textContent=n;num.style.fontSize=n>99?'7cqw':'';label.textContent=n>3?'ENDLESS':'LEVEL '+n};
const advanceLevel=()=>{memLevel=getLevel()+1;try{localStorage.setItem(LK,memLevel)}catch{}updateLevelDenoter()};
updateLevelDenoter();addEventListener('pageshow',updateLevelDenoter);

// ---- Rules & Controls ----
const RULES_BTN='assets/images/rules_btn.png',RULES_PANEL='assets/images/rules_panel.webp'; 
const rb=document.createElement('button');rb.className='rbtn';rb.setAttribute('aria-label','Rules and Controls');rb.textContent='Rules & Controls';
const bi=new Image;bi.alt='';bi.onload=()=>{rb.replaceChildren(bi);rb.classList.add('art-ok')};bi.src=RULES_BTN;
$('start').querySelector('.art').append(rb);
const RM=document.createElement('div');RM.id='rules';RM.hidden=true;RM.setAttribute('role','dialog');RM.setAttribute('aria-modal','true');RM.setAttribute('aria-label','Rules and Controls');
RM.innerHTML='<div class=rwrap><img alt="Rules and Controls"><button id=rclose aria-label=Close>CLOSE</button></div>';
document.body.append(RM);
const wrap=RM.firstChild,pi=wrap.querySelector('img'),rc=wrap.querySelector('button');
pi.onerror=()=>{wrap.className='rfall';pi.remove();rc.insertAdjacentHTML('beforebegin','<h2>Rules &amp; Controls</h2><p>Knock rivals off the stage. Each fighter has 3 lives; the last one standing wins. Higher damage % means you fly farther.</p><p><b>Move:</b> Joystick or A / D<br><b>Jump (twice):</b> Space<br><b>Light attack:</b> J<br><b>Heavy attack:</b> K<br><b>Throw:</b> L<br><b>Special:</b> E, when charged</p>')};
pi.src=RULES_PANEL;
const openRules=()=>{RM.hidden=false;$('m').inert=true;rc.focus()};
const closeRules=()=>{if(RM.hidden)return;RM.hidden=true;$('m').inert=false;rb.focus()};
rb.onclick=()=>{triggerHaptic(15);openRules()};
RM.onclick=e=>{if(e.target==RM||e.target==rc)closeRules()};
// capture phase, so the game's own Escape handler does not also leave the screen
addEventListener('keydown',e=>{if(RM.hidden)return;e.stopImmediatePropagation();if(e.key=='Escape'){e.preventDefault();closeRules()}},true);

apply();muted();
})();

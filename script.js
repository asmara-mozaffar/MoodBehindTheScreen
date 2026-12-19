/* ===== helpers ===== */
const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const today=()=>new Date().toISOString().slice(0,10);
$('#start').onclick=()=>{$('#quiz').scrollIntoView({behavior:'smooth'})};

/* ===== daily quote / fact (changes daily; button shuffles) ===== */
const QUOTES=["Moods last longer than emotions, which is why a bad mood can colour a whole day.","Naming a feeling out loud can make it feel smaller.","You are allowed to be both okay and not okay.","Being tired can look a lot like being sad. Sleep first, judge later.","Scrolling for comfort often brings the opposite. Notice how you feel after.","Feeling too much is not a flaw. It means you notice.","A reply you never send still counts as a feeling you had.","Being quiet is not the same as having nothing to say."];
let qi=Math.floor(Date.now()/864e5)%QUOTES.length;
const showQuote=()=>{$('#qt').textContent='“'+QUOTES[qi]+'”'};
$('#nq').onclick=()=>{qi=(qi+1)%QUOTES.length;showQuote()};showQuote();

/* ===== quiz data: [emoji, text, type]. Types: D dreamer, M mask, S signal, E electric ===== */
const Q=[
["Hidden Emotions","tiles","It’s 2am and you’re awake. What’s the thought?",[["🌌","What if I’m meant for more?","D"],["🎭","Did I act normal today?","M"],["🔇","I just need silence","S"],["⚡","I feel too much to switch off","E"]]],
["Hidden Emotions","list","Which feeling do you hide best?",[["💭","Longing, behind a daydream","D"],["😂","Sadness, behind a joke","M"],["😶","Excitement, behind a calm face","S"],["🔥","None, it all shows on my face","E"]]],
["Your Online Personality","bubbles","Your last post or story was…",[["🎵","A song lyric, no caption","D"],["🤪","A funny moment with friends","M"],["👀","Nothing, I just watch","S"],["💥","A raw, unfiltered thought","E"]]],
["Your Online Personality","list","Someone leaves you on read. You…",[["🔁","Replay everything I said","D"],["😜","Send a meme to break the ice","M"],["📵","Put the phone down. Fine.","S"],["💌","Feel it instantly, text again","E"]]],
["Your Emotional Side","tiles","Pick the weather of your inner world",[["🌙","Moonlit rain","D"],["🌈","Sun showers","M"],["🌫️","Soft fog","S"],["⛈️","Lightning storm","E"]]],
["Your Emotional Side","list","A friend is crying. Your first move?",[["🤝","Sit close and feel it with them","D"],["🎈","Lighten the mood gently","M"],["🎧","Stay calm and just listen","S"],["😭","Cry too, honestly","E"]]],
["Things You Never Say","bubbles","What you rarely say out loud",[["🔮","I wish someone got me without words","D"],["🎪","I’m tired of being the fun one","M"],["🤍","I actually care a lot","S"],["🌊","I’m scared I’m too much","E"]]],
["Things You Never Say","list","The text you draft but never send says…",[["⏳","I miss how things used to feel","D"],["🗣️","Can we talk for real?","M"],["🙏","Thank you, it meant a lot","S"],["💔","That really hurt me","E"]]],
["Your Digital Behavior","tiles","Your late-night screen time is mostly…",[["🎶","Music and deep videos","D"],["💬","Group chats and reels","M"],["🔍","Scrolling quietly, no posting","S"],["🌀","Everything at once","E"]]],
["Your Digital Behavior","list","Phone at 1% battery. You feel…",[["🕊️","Oddly peaceful","D"],["😬","Scared to miss the chat","M"],["😌","Totally fine","S"],["🚨","Instant panic","E"]]]];
/* result types: name, emoji, two gradient colours, text */
const R={
D:{n:"The Hidden Dreamer",e:"🌙",c:["#5b3bd6","#b04fd0"],d:"You feel deeply and think even deeper. Your inner world is full of ideas, memories and “what ifs” most people never see.",s:["Deep empathy","Rich imagination","Meaningful bonds"],h:["Longing to be understood without explaining","Fear of being forgotten","Tiredness from overthinking"],o:"The quiet poet: lyrics, late-night posts, and a few people who really know you.",m:"Your depth isn’t too much. It’s your superpower. Let one person in tonight.",t:["Write the 2am thought down instead of replaying it","Share one honest sentence with one person","Give worry a 10-minute window, then close it"]},
M:{n:"The Glitter Mask",e:"✨",c:["#e0559e","#8a63ff"],d:"You light up rooms and keep everyone laughing. Your energy is real, but humor is also your armor, and it isn’t the whole story.",s:["Warmth","Humor that heals","Social courage"],h:["Tired of performing","Wishing someone would ask twice","Fear the real you is less fun"],o:"The vibe-setter: memes, reactions, and the one who keeps the group chat alive.",m:"You’re loved on your quiet days too. You don’t have to sparkle to belong.",t:["Answer “how are you” honestly once this week","Take one hour offline with no audience","Tell a friend you need a listener, not a joke"]},
S:{n:"The Quiet Observer",e:"🌫️",c:["#3f7fe0","#7e6bd8"],d:"You observe before you act. Calm, thoughtful and steady, you’re trusted by people who don’t know how much you notice.",s:["Calm under pressure","Sharp observation","Loyalty"],h:["Caring more than you show","Wanting to be invited in","Worry that speaking up is a burden"],o:"The silent watcher: you notice everything and post rarely, but it means something.",m:"Your quiet isn’t absence. Say one small thing. It will matter more than you think.",t:["Send one appreciation text today","Share an opinion in a small group first","Notice what you feel before deciding it doesn’t matter"]},
E:{n:"The Electric Heart",e:"⚡",c:["#ff5fa2","#7a4dff"],d:"You feel everything at full volume. Passion, honesty and intensity drive you, and the world looks more vivid because of it.",s:["Honesty","Passion","Courage to feel"],h:["Fear of being “too much”","Exhaustion after big feelings","Wanting a calm you can’t find"],o:"The open book: raw thoughts, fast replies, and posts that start conversations.",m:"Big feelings mean a big heart. Learn to ride the wave instead of fighting it.",t:["Take three slow breaths before replying when you’re hot","Name the feeling and rate it 1 to 10","Move your body to burn off the surge"]}};

/* ===== quiz engine: one question per screen, back button, progress bar ===== */
let qn=0,ans=[];
function renderQ(){
  const box=$('#qbox');
  if(qn>=Q.length)return renderResult();
  const [cat,style,text,opts]=Q[qn];
  box.innerHTML=`<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${qn}"><i style="width:${qn/Q.length*100}%"></i></div>
  <div class="qmeta"><span class="chip">${cat}</span><span>${qn+1} / ${Q.length}</span></div>
  <div class="q"><div class="ask"><span class="av">💭</span><h3>${text}</h3></div><div class="opts ${style}">${opts.map((o,i)=>`<button class="opt ${ans[qn]===o[2]?'on':''}" data-k="${o[2]}"><span>${o[0]}</span><span>${o[1]}</span></button>`).join('')}</div></div>
  <div class="qnav"><button class="ghost" id="back" ${qn?'':'disabled'}>← Back</button><span class="react" id="react"></span></div>`;
  requestAnimationFrame(()=>{box.querySelector('.bar i').style.width=(qn+1)/Q.length*100+'%'});
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(box.dataset.lock)return;box.dataset.lock=1;ans[qn]=b.dataset.k;box.querySelectorAll('.opt').forEach(x=>x.classList.remove('on'));b.classList.add('on');$('#react').textContent=pick(REACT[b.dataset.k]);setTimeout(()=>{delete box.dataset.lock;qn++;renderQ()},1000)});
  $('#back').onclick=()=>{if(box.dataset.lock)return;qn--;renderQ()};
}
/* count answers per type; highest wins */
function renderResult(){
  const tally={D:0,M:0,S:0,E:0};ans.forEach(k=>tally[k]++);
  const so=Object.keys(tally).sort((a,b)=>tally[b]-tally[a]),pair=[so[0],so[1]].sort().join('');
  /* special blends: Dreamer+Observer = Silent Thinker, Dreamer+Electric = Overthinker */
  const key=pair==='DS'?'T':pair==='DE'?'O':so[0],r=R[key];
  const lab={D:'Depth',M:'Sparkle',S:'Calm',E:'Intensity'};
  const mix=['D','M','S','E'].map(k=>`<div class="meter"><span>${lab[k]}</span><b><i data-w="${tally[k]*10}%"></i></b></div>`).join('')+`<p style="color:var(--mute);margin-top:.6rem">Strongest signals: ${R[so[0]].n} + ${R[so[1]].n}.</p>`;
  const li=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
  const card=(i,t,body,w)=>`<div class="rc ${w||''}" style="--d:${i*.12}s"><h4>${t}</h4>${body}</div>`;
  $('#qbox').innerHTML=`<div class="res"><div class="hero-res" style="--c1:${r.c[0]};--c2:${r.c[1]}"><span class="big">${r.e}</span><p>Your emotional personality</p><h3>${r.n}</h3><p>${r.d}</p></div>
  <div class="rgrid">${card(1,'💪 Emotional strengths',li(r.s))}${card(2,'🔎 Possible hidden feelings',li(r.h))}${card(3,'📱 Your online personality','<p>'+r.o+'</p>')}${card(4,'🧭 Ways to understand yourself',li(r.t))}${card(5,'💜 Message for you','<p>'+r.m+'</p>','wide')}${card(6,'📊 Your emotional mix',mix,'wide')}</div>
  <div class="row"><button class="btn" id="again">Retake quiz</button><button class="ghost" id="back2">← Change last answer</button></div><p class="disc">For self-reflection and entertainment only. This is not a psychological diagnosis.</p></div>`;
  setTimeout(()=>document.querySelectorAll('.meter i').forEach(i=>i.style.width=i.dataset.w),300);
  $('#again').onclick=()=>{qn=0;ans=[];renderQ()};
  $('#back2').onclick=()=>{qn=Q.length-1;renderQ()};
}
renderQ();

/* ===== mood check-in: orbs, saved per day, 7-day strip ===== */
const MOODS=[["😊","Bright",50,"Bright days deserve a moment. What made it good?"],["😌","Calm",170,"Calm is rare online. Protect it for a few more minutes."],["😔","Low",225,"Low days count. Be gentle with yourself and eat something."],["😰","Anxious",350,"Breathe out slowly for six counts. You’re safe right now."],["😤","Frustrated",15,"Frustration is energy. Walk it off before you reply to anyone."],["😴","Drained",265,"You may need rest more than motivation."]];
const orbs=$('#orbs');
MOODS.forEach((m,i)=>{const b=document.createElement('button');b.className='mo';b.style.setProperty('--h',m[2]);b.style.setProperty('--t',(4+i*.5)+'s');b.innerHTML=`${m[0]}<small>${m[1]}</small>`;b.setAttribute('aria-pressed','false');
 b.onclick=()=>{orbs.querySelectorAll('.mo').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');
  const log=store.get('mbts_mood',{});log[today()]=i;store.set('mbts_mood',log);$('#mreply').textContent=m[3];setFace(i);setTimeout(drawDaily,0);document.documentElement.style.setProperty('--glow',m[2]);drawWeek()};orbs.appendChild(b)});
function drawWeek(){const log=store.get('mbts_mood',{});let h='<span>Last 7 days:</span>';
 for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);h+=`<span class="dot" title="${d}">${log[d]!==undefined?MOODS[log[d]][0]:'·'}</span>`}$('#week').innerHTML=h}
drawWeek();

/* ===== random question generator ===== */
const RQ=["What do you pretend not to care about?","Which app knows you best, and what does it know?","When did you last cry, and did you tell anyone?","What would your 2am self say to your daytime self?","Which of your feelings do you edit before posting?","Who do you feel most like yourself around?","What are you waiting for permission to feel?","What’s one thing you wish people asked you?","What did you smile at today but didn’t share?","If your mood had a song right now, what would it be?"];
$('#rb').onclick=()=>{const e=$('#rq');e.style.animation='none';e.offsetHeight;e.style.animation='';e.textContent=pick(RQ)};

/* ===== music and mood ===== */
const MUSIC={"Lo-fi":"You crave calm focus. You may be using soft sound to quiet a busy mind.","Pop":"You like shared joy and energy. You feel safest in bright, connected moments.","Rock":"You feel intensely and need a place for it. Loud music helps you release it.","Hip-hop":"You value truth and rhythm. Your feelings often come out as words.","Indie / Sad":"You find comfort in feeling it fully. Sad songs make you feel less alone.","Instrumental":"You process without words. Music gives your emotions room to move.","Electronic":"You chase energy and escape, and sometimes a reset from overthinking."};
Object.keys(MUSIC).forEach(g=>{const b=document.createElement('button');b.textContent=g;b.onclick=()=>{document.querySelectorAll('#genres button').forEach(x=>x.classList.remove('on'));b.classList.add('on');$('#mread').textContent=MUSIC[g]};$('#genres').appendChild(b)});

/* ===== feelings wall (stored on this device; text added with textContent for safety) ===== */
const COL=["#ffd1ea","#d9ccff","#cfe3ff","#ffe3f3","#e4d8ff"];
let wall=store.get('mbts_wall',["I smile a lot more than I feel it.","Some days I just want someone to ask twice.","I’m proud of myself and no one knows why."]);
function drawWall(){const w=$('#notes');w.innerHTML='';wall.forEach((t,i)=>{const n=document.createElement('div');n.className='note';n.style.setProperty('--nc',COL[i%COL.length]);n.style.setProperty('--r',((i%5)-2)*.8+'deg');
 const p=document.createElement('p');p.textContent=t;const b=document.createElement('button');b.textContent='💜 Me too';b.onclick=()=>{b.textContent='💜 You’re not alone';b.disabled=true};n.append(p,b);w.appendChild(n)})}
$('#wp').onclick=()=>{const v=$('#wt').value.trim();if(!v){$('#wt').focus();return}wall.unshift(v);wall=wall.slice(0,30);store.set('mbts_wall',wall);$('#wt').value='';drawWall()};drawWall();

/* ===== journal ===== */
const JP=["Today I felt…","Something I didn’t say today is…","One thing that drained me…","One small thing that helped…","If I were kinder to myself I would…"];
const setP=()=>{$('#jp').textContent=pick(JP)};setP();$('#jn').onclick=setP;
let jl=store.get('mbts_journal',[]);
function drawJ(){const e=$('#entries');e.innerHTML='';jl.forEach((j,i)=>{const d=document.createElement('div');d.className='entry';const t=document.createElement('time');t.textContent=j.d;const p=document.createElement('p');p.textContent=j.t;const b=document.createElement('button');b.textContent='Delete';b.onclick=()=>{jl.splice(i,1);store.set('mbts_journal',jl);drawJ()};d.append(t,p,b);e.appendChild(d)})}
$('#js').onclick=()=>{const v=$('#jt').value.trim();if(!v){$('#jt').focus();return}jl.unshift({d:new Date().toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),t:v});store.set('mbts_journal',jl);$('#jt').value='';drawJ()};drawJ();
/* ===== mascot Moodi: draws the cartoon, reacts to mood, hops when clicked ===== */
const MOUTH=["M44 68q16 18 32 0","M48 70q12 8 24 0","M48 78q12-10 24 0","M44 74q4-6 8 0t8 0t8 0t8 0","M48 76h24","M50 76q10 4 20 0"];
const pals=[...document.querySelectorAll('.pal')];
pals.forEach((el,n)=>{
  el.innerHTML=`<svg viewBox="0 0 120 120" role="img" aria-label="Moodi, the friendly mood mascot"><defs><radialGradient id="mg${n}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".35" style="stop-color:hsl(var(--mh) 90% 78%)"/><stop offset="1" style="stop-color:hsl(calc(var(--mh) + 40) 70% 55%)"/></radialGradient></defs>
  <g class="arm l"><ellipse cx="12" cy="72" rx="10" ry="6" fill="url(#mg${n})"/></g><g class="arm r"><ellipse cx="108" cy="72" rx="10" ry="6" fill="url(#mg${n})"/></g>
  <path d="M60 14c28 0 46 20 46 46s-18 46-46 46S14 86 14 60 32 14 60 14z" fill="url(#mg${n})"/>
  <ellipse class="eye" cx="46" cy="54" rx="5.5" ry="7" fill="#2a1a4d"/><ellipse class="eye" cx="74" cy="54" rx="5.5" ry="7" fill="#2a1a4d"/>
  <circle cx="48" cy="51" r="2" fill="#fff"/><circle cx="76" cy="51" r="2" fill="#fff"/>
  <path class="brows" d="M38 40l14 5M82 40l-14 5" stroke="#2a1a4d" stroke-width="3" stroke-linecap="round" fill="none"/>
  <circle cx="33" cy="68" r="6" fill="#ff7eb6" opacity=".5"/><circle cx="87" cy="68" r="6" fill="#ff7eb6" opacity=".5"/>
  <path class="mouth" d="${MOUTH[0]}" fill="none" stroke="#2a1a4d" stroke-width="3.5" stroke-linecap="round"/>
  <text class="spark" x="96" y="20" font-size="16" style="fill:hsl(var(--mh) 95% 82%)">✦</text><text class="spark" x="6" y="36" font-size="12" style="fill:hsl(var(--mh) 95% 82%);animation-delay:1s">✦</text></svg>`;
  el.onclick=()=>el.classList.add('hop');
  el.addEventListener('animationend',e=>{if(e.animationName==='hop')el.classList.remove('hop')});
});
/* change every Moodi's face and colour to match the chosen mood */
function setFace(i){pals.forEach(el=>{el.dataset.m=i;el.style.setProperty('--mh',MOODS[i][2]);el.querySelector('.mouth').setAttribute('d',MOUTH[i])})}
/* ===== v3: extra result types, quiz reactions, particles, daily challenge ===== */
R.T={n:"The Silent Thinker",e:"🌌",c:["#2f4fd8","#7a4dff"],d:"Your mind never really goes quiet, but you keep most of it to yourself. You think in layers and notice what others miss.",s:["Deep reflection","Calm presence","Original ideas"],h:["Wanting someone to ask what you’re thinking","Feeling unseen even in a crowd","Fear that your thoughts are too much to share"],o:"The silent scroller: you read, think and save things, and share only what truly matters.",m:"Your thoughts deserve air. Share one with someone safe today.",t:["Voice-note a thought to yourself first","Pick one safe person for one honest sentence","Set a quiet thinking time, then stop when it ends"]};
R.O={n:"The Overthinker",e:"🌀",c:["#d9429a","#4b3bd6"],d:"You feel a lot and analyze all of it, so one small moment can become a whole story. It’s exhausting, and it comes from caring.",s:["Self-awareness","Attention to detail","Strong empathy"],h:["Fear of getting it wrong","Replaying conversations at night","Needing reassurance but hiding it"],o:"The rewriter: you draft, delete and re-read messages before you send them.",m:"Not every thought is a fact. You’re doing better than your mind says.",t:["Ask “what’s the evidence?” before believing a worry","Write the loop down, then close the notebook","Do one small action instead of one more thought"]};
const REACT={D:["Ooh, that’s a deep one. 🌙","I felt that. Go on…","Interesting. Very you."],M:["Ha, classic! 😄","I see the sparkle. What’s under it?","Noted, with a smile."],S:["Quiet, but I noticed. 👀","Calm choice. I like it.","Still waters, huh?"],E:["Whoa, big feelings! ⚡","Honest. I respect that.","That one had energy!"]};
for(let i=0;i<14;i++){const p=document.createElement('i');p.className='pt';p.style.cssText=`--x:${Math.random()*100}%;--z:${14+Math.random()*34}px;--c:${pick(['#00f0ff','#ff2bd6','#b388ff'])};--s:${20+Math.random()*25}s;animation-delay:-${Math.random()*20}s`;$('#pts').appendChild(p)}
const CH=["Send a kind message to someone you haven’t talked to in a while.","Spend 10 minutes with no screen and notice how you feel.","Write down three feelings you had today.","Tell someone one honest thing about your day.","Mute one thing online that drains you.","Say one kind thing to yourself, out loud.","Listen to one song and name the feeling it gives you."];
/* daily challenge, streak (mood check-in or challenge counts) and mood history */
function drawDaily(){const cl=store.get('mbts_chal',{}),ml=store.get('mbts_mood',{}),done=!!cl[today()];
  $('#chp').textContent=CH[Math.floor(Date.now()/864e5)%CH.length];$('#chb').textContent=done?'Done today 🎉':'I did it ✓';$('#chb').disabled=done;
  let s=0;for(let i=(done||ml[today()]!==undefined)?0:1;i<400;i++){const d=new Date(Date.now()-i*864e5).toISOString().slice(0,10);if(cl[d]||ml[d]!==undefined)s++;else break}
  $('#streak').textContent=s?`🔥 ${s}-day streak. Come back tomorrow to keep it.`:'Start a streak: check in your mood or finish today’s challenge.';
  const c={};Object.values(ml).forEach(v=>c[v]=(c[v]||0)+1);
  $('#hist').innerHTML=Object.keys(c).length?'<strong>Your mood history:</strong>'+Object.keys(c).map(k=>`<span>${MOODS[k][0]} ${MOODS[k][1]} ×${c[k]}</span>`).join(''):''}
$('#chb').onclick=()=>{const cl=store.get('mbts_chal',{});cl[today()]=1;store.set('mbts_chal',cl);drawDaily()};drawDaily();

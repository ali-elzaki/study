/* نظامي+ : إضافة صغيرة فوق التطبيق، ما بتغيّر بياناتك ولا مفتاح التخزين */
(()=>{try{
const S={on:(()=>{try{return localStorage.getItem('nz_snd')!=='0'}catch(e){return true}})()};
let ac;
const tone=(f,t,d,v=.15,ty='sine')=>{if(!S.on)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d)}catch(e){}};
const ding=()=>{tone(880,0,.15);tone(1320,.09,.22)};
const fan=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.32,.18,'triangle'));
const boom=()=>{const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:99';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);const x=c.getContext('2d'),cl=['#7c9cff','#55d6be','#f4c66a','#ff7e88','#a58bff'],p=Array.from({length:90},()=>({x:innerWidth/2,y:innerHeight*.6,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,r:Math.random()*5+3,c:cl[Math.random()*5|0]}));let n=0;(function f(){x.clearRect(0,0,c.width,c.height);p.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.35;x.fillStyle=q.c;x.fillRect(q.x,q.y,q.r,q.r)});if(++n<110)requestAnimationFrame(f);else c.remove()})()};

/* 1) صوت + احتفال عند كل مكسب، وصوت أكبر وقصاصات عند مستوى جديد */
const _a=awardXP;
window.awardXP=function(xp,c,r){const l=getLevel(state.xp);_a(xp,c,r);if(getLevel(state.xp)>l){fan();boom()}else ding()};

/* 2) إصلاح سلسلة الأيام: كانت ثابتة على صفر، دلوقتي بتتحسب من سجلك الحقيقي */
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const calcStreak=()=>{const act=new Set((state.activityLog||[]).map(x=>key(new Date(x.date))));const has=k=>Object.values((state.done||{})[k]||{}).some(Boolean)||((state.questDone||{})[k]||[]).length>0||act.has(k);let d=new Date(),n=0;if(!has(key(d)))d.setDate(d.getDate()-1);while(has(key(d))){n++;d.setDate(d.getDate()-1)}return n};

/* 3) جملة تحفيزية يومية */
const Q=['كل إنجاز النهاردة تصويت للشخص اللي عايز تبقاه.','ابدأ بدقيقتين، والباقي هييجي لوحده.','متفوّتش مرتين ورا بعض.','النظام بيكسب على الحماس.','الانتظام أهم من الكمال.','خطوة صغيرة كل يوم أقوى من قفزة مرة في الشهر.'];
const _h=renderHome;
window.renderHome=function(){state.streak=calcStreak();_h();let e=document.getElementById('nzQ'),a=document.getElementById('dayType');if(a){if(!e){e=document.createElement('div');e.id='nzQ';e.className='small';e.style.cssText='color:#f4c66a;margin-top:2px';a.after(e)}e.textContent='💬 '+Q[Math.floor(Date.now()/864e5)%Q.length]}};

/* 4) يوم مثالي: بونص لما تخلص كل عادات اليوم */
const _c=completeHabit;
window.completeHabit=function(id,xp){_c(id,xp);const hs=currentHabits();state.perfectDays=state.perfectDays||[];if(hs.length&&hs.every(h=>statusFor(h)==='done')&&!state.perfectDays.includes(state.dayKey)){state.perfectDays.push(state.dayKey);awardXP(40,15,'🌟 يوم مثالي');boom();save();toast('🌟 يوم مثالي! +40 XP مكافأة')}};

/* 5) عادات مقترحة بنظام ربط العادات: دوسة واحدة وتتضاف */
const SUG=[['🚪','اخرج من البيت 10 دقايق','أول ما تخلص أي مهمة','17:30',10,'صحة'],['💧','كوباية مياه أول ما تصحى','بعد ما تفتح عينك','07:00',2,'صحة'],['🛏️','رتب سريرك','بعد كوباية المياه','07:05',3,'حياة شخصية'],['🌬️','5 دقايق تنفس وهدوء','قبل المذاكرة العميقة','19:05',5,'حياة شخصية'],['📝','راجع يومك واكتب إنجازاً واحداً','قبل النوم','23:00',5,'حياة شخصية']];
const sug=()=>{const g=document.querySelector('#habits .grid');if(!g)return;let c=document.getElementById('nzSug');if(!c){c=document.createElement('div');c.id='nzSug';c.className='card span-12';g.appendChild(c)}c.innerHTML='<div class="section-title"><h2>💡 عادات مقترحة</h2><button class="btn tiny secondary" onclick="nzSnd()">'+(S.on?'🔊 الصوت شغال':'🔇 الصوت مقفول')+'</button></div><p class="muted small">دوس على عادة تتضاف لأيام الجامعة والإجازة، وتقدر تعدّل وقتها بعدين.</p>'+SUG.map((s,i)=>{const has=state.habits.some(h=>h.name===s[1]);return '<div class="reward"><div><b>'+s[0]+' '+s[1]+'</b><div class="muted small">'+s[2]+' · '+s[4]+' دقيقة</div></div><button class="btn tiny '+(has?'secondary':'green')+'" '+(has?'disabled':'')+' onclick="nzAdd('+i+')">'+(has?'مضافة':'＋ إضافة')+'</button></div>'}).join('')};
window.nzAdd=i=>{const s=SUG[i];['uni','off'].forEach((d,j)=>{if(!state.habits.some(h=>h.name===s[1]&&h.days===d))state.habits.push({id:Date.now()+j+i*10,name:s[1],cue:s[2],days:d,time:s[3],duration:s[4],category:s[5],step:0,every:14,max:0,start:todayKey()})});save();toast('✅ اتضافت — شوفها في العادات')};
window.nzSnd=()=>{S.on=!S.on;try{localStorage.setItem('nz_snd',S.on?'1':'0')}catch(e){}if(S.on)ding();sug()};
const _r=renderHabits;
window.renderHabits=function(){_r();sug()};

renderAll();
}catch(e){console.error('nezami-plus',e)}})();

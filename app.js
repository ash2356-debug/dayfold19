'use strict';
const $=s=>document.querySelector(s), main=$('main'), dlg=$('dialog');
const paths={
 today:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
 planner:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M7 14h1m4 0h1m4 0h1M7 17h1m4 0h1',
 insights:'M4 20V10m7 10V4m7 16v-7',settings:'M4 7h7m4 0h5M4 17h3m4 0h9M11 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 water:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0C19 10 14 6 12 2ZM9 14q0 2 2 3',
 money:'M20 9V7H5a2 2 0 0 1 0-4h12v4M3 5v13q0 2 2 2h15v-4m1-5h-5a2.5 2.5 0 0 0 0 5h5z',
 focus:'M12 6a8 8 0 1 0 .01 0M12 6V3M9 2h6m3 6 2-2m-8 8 3-4',
 more:'M5 12h.1m6.9 0h.1m6.9 0h.1',plus:'M12 5v14M5 12h14',check:'M5 12l5 5 9-10',close:'M6 6l12 12M6 18 18 6',
 play:'M7 4v16l13-8z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 walk:'M14 3a1 1 0 1 0 0 .1M5 12l2-4 5-1 3 4 4 1M12 7l-2 7-5 6m5-6 5 2 2 5',
 moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',list:'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4'
};
const ico=(k,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='more'?3.6:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'), key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const today=()=>key(new Date()), date=k=>new Date(k+'T12:00:00'), shift=(k,n)=>{let d=date(k);d.setDate(d.getDate()+n);return key(d)};
const fmt=(k,opt={day:'numeric',month:'short'})=>date(k).toLocaleDateString('en-GB',opt);
const format=n=>Number(n.toFixed(2)).toLocaleString('en-IN',{maximumFractionDigits:2}), rupees=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const dbkey='dayfold-v1:'+location.pathname.replace(/index\.html$/,'');
const init=()=>({v:1,name:'',goals:[0,0,0],habits:[{id:'walk',name:'Take a walk'},{id:'book',name:'Read a book'},{id:'moon',name:'Sleep on time'}],days:{},timer:null});
const empty=()=>({tasks:[],checks:[],logs:[[],[],[]],note:''});
const day=(k=selected)=>db.days[k]||empty(), touch=(k=selected)=>db.days[k]??=empty();
let db=init(),saved=null,locked=false,selected=today(),lastDate=today(),range=7,toastId,view='today',draft={};
function warn(t){$('#notice').hidden=false;$('#notice').textContent=t}
try{saved=localStorage.getItem(dbkey);if(saved)db=JSON.parse(saved)}catch{locked=true;warn('Storage unavailable. Changes will be temporary. Export a backup before closing.')}
function toast(t){$('#toast').textContent=t;clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').textContent='',2700)}
function save(msg){
 try{
 if(locked)throw Error();
 if(localStorage.getItem(dbkey)!==saved){locked=true;throw Error()}
 let next=JSON.stringify(db);localStorage.setItem(dbkey,next);saved=next
 }catch{warn('Changes could not be saved locally. Export your backup before reloading. Check storage or other tabs.');msg='Session only · export a backup'}
 dlg.close();render();if(msg)toast(msg)
}
const kinds=['water','money','focus'],labels=['Water intake','Spending','Focus time','Tasks completed','Habits completed'];
const total=(d,i)=>i===3?d.tasks.filter(t=>t.done).length:i===4?d.checks.length:d.logs[i].reduce((n,e)=>n+e.n,0);
const unit=(n,i)=>i===0?(n>=1000?format(n/1000)+' L':format(n)+' ml'):i===1?rupees(n):i===2?(n<60?format(n)+' min':Math.floor(n/60)+'h '+n%60+'m'):format(n);
const btn=(act,title,icon='plus',s='icon')=>`<button type="button" class="${s}" data-act="${act}" title="${esc(title)}" aria-label="${esc(title)}">${ico(icon)}</button>`;
const checked=(act,on,title)=>`<button class="check ${on?'on':''}" data-act="${act}" aria-pressed="${on}" aria-label="${esc(title)}">${on?ico('check',16):''}</button>`;
function cards(d){
 return '<div class="stats">'+kinds.map((k,i)=>{
 let n=total(d,i),g=db.goals[i],timer=i===2&&db.timer;
 let short=['Water','Spending','Focus'][i];
 return `<section class="stat ${k}">
 <button class="label" data-act="log:${i}"><span class="badge">${ico(k,21)}</span><span class="full-label">${labels[i]}</span><span class="short-label">${short}</span></button>
 ${btn('log:'+i,short+' history and entries','more','icon more')}
 <canvas data-spot="${i}" width="330" height="330" aria-hidden="true"></canvas>
 <div class="value">${i===0?format(n)+' <small>ml</small>':i===1?rupees(n):Math.floor(n/60)+'<small>h</small> '+n%60+'<small>m</small>'}</div>
 <div class="actions"><button class="tint" data-act="${['drink','add:1',selected===today()||timer?'timer':'add:2'][i]}">${ico(i===2&&selected===today()?'play':'plus',16)}${['250 ml','Expense',timer?'<span data-clock></span>':selected===today()?'Start timer':'Log time'][i]}</button></div>
 ${g?`<div class="goal ${i===1&&n>g?'over':''}"><div><i style="width:${Math.min(100,n/g*100)}%"></i></div>${i===1?rupees(Math.abs(n-g))+(n>g?' over':' left'):'Goal '+unit(g,i)}</div>`:''}</section>`
 }).join('')+'</div>'
}
// Task periods share a single underlying record. Older tasks are daily.
let scope='day';
const periods=['day','week','month'],periodNames=['Daily','Weekly','Monthly']
function spanFor(k,kind=scope){
 let start=k,end=k
 if(kind==='week'){start=shift(k,-((date(k).getDay()+6)%7));end=shift(start,6)}
 if(kind==='month'){
  start=k.slice(0,7)+'-01'
  const last=date(start);last.setMonth(last.getMonth()+1,0);end=key(last)
 }
 return {start,end}
}
function spanText(k,kind=scope){
 const {start,end}=spanFor(k,kind)
 if(kind==='week')return fmt(start)+' – '+fmt(end,{day:'numeric',month:'short',year:'numeric'})
 if(kind==='month')return fmt(k,{month:'long',year:'numeric'})
 return fmt(k,{weekday:'short',day:'numeric',month:'short'})
}
function periodTasks(k=selected,kind=scope){
 const {start,end}=spanFor(k,kind),tasks=[]
 for(let dayKey=start;dayKey<=end;dayKey=shift(dayKey,1)){
  for(const t of db.days[dayKey]?.tasks||[]){
   if((t.scope||'day')===kind)tasks.push({...t,dayKey})
  }
  if(dayKey===end)break
 }
 return tasks
}
const draftKey=()=>scope+':'+spanFor(selected).start
const taskOrder=(a,b)=>Number(!!a.done)-Number(!!b.done)||a.p-b.p||(a.time||'zz').localeCompare(b.time||'zz')
function plan(d){
 const tasks=periodTasks().sort(taskOrder)
 const done=tasks.filter(t=>t.done).length
 const taskPanel=`<section class="panel plan-card">
 <div class="between"><div class="row"><h2>Tasks</h2><span class="count">${done}/${tasks.length}</span></div>
 <button class="primary" aria-label="Add task" data-act="task">${ico('plus',17)}<span>Add task</span></button></div>
 <div class="periods" role="group" aria-label="Task periods">${periods.map((kind,i)=>{
   const list=kind===scope?tasks:periodTasks(selected,kind)
   const remaining=list.filter(t=>!t.done).length
   return `<button data-act="scope:${kind}" aria-pressed="${kind===scope}">${periodNames[i]}${remaining?`<span>${remaining}</span>`:''}</button>`
 }).join('')}</div>
 <div class="period-nav">${btn('step:prev','Previous '+scope,'left')}<button data-act="current" title="Return to current ${scope}">${spanText(selected)}</button>${btn('step:next','Next '+scope,'right')}</div>
 <form class="quick" id="quick">${ico('plus',18)}<input maxlength="150" name="text" aria-label="Quick add a task" placeholder="Add a ${periodNames[periods.indexOf(scope)].toLowerCase()} task…" value="${esc(draft[draftKey()])}" required><button type="submit">Add</button></form>
 ${tasks.map(t=>{
  const meta=[t.time,t.done?(scope==='day'?'Done'+(t.doneAt?' '+t.doneAt:''):'Done '+fmt(t.dayKey)):''].filter(Boolean).join(' · ')
  return `<div class="line">${checked('toggle:'+t.id,!!t.done,'Complete '+t.text)}<button class="grow task" data-act="task:${t.id}"><span class="${t.done?'done':''}">${esc(t.text)}</span>${meta?`<small>${esc(meta)}</small>`:''}</button>${t.p===1?'<span class="priority">Must do</span>':t.p===3?'<small>If time</small>':''}${btn('task:'+t.id,'Edit task','more')}</div>`
 }).join('')||`<div class="empty">${ico('list',28)}<strong>Your ${scope} is open</strong>${scope==='day'?'What’s your first priority?':'Add a task you can finish anytime this '+scope+'.'}</div>`}
 </section>`
 return `<div class="grid plan-grid">${taskPanel}${gardenCard()}
 <section class="panel habits"><div class="between"><div class="row"><h2>Daily habits</h2><span class="count">${db.habits.filter(h=>d.checks.includes(h.id)).length}/${db.habits.length}</span></div>${btn('habit','Add habit','plus','icon outline')}</div>
 ${db.habits.map((h,i)=>`<div class="line"><span class="badge ${['','money','focus'][i%3]}">${ico(['walk','book','moon'].includes(h.id)?h.id:'check',18)}</span><button class="grow task" data-act="habit:${h.id}">${esc(h.name)}</button>${checked('tick:'+h.id,d.checks.includes(h.id),h.name)}</div>`).join('')||'<p class="hint">Use + to add a daily habit.</p>'}
 </section>
 <section class="panel note"><div class="between"><h2>Daily reflection</h2>${btn('note','Edit reflection','edit')}</div><p class="sub" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(d.note)||'What went well? What should carry over to tomorrow?'}</p></section></div>`
}
function stepPeriod(amount){
 const {start,end}=spanFor(selected)
 const k=amount<0?shift(start,-1):shift(end,1)
 if(k<'1901-01-01'||k>'9998-12-31'||k.length!==10)return
 go(scope==='month'?k.slice(0,7)+'-01':scope==='week'?shift(selected,7*amount):k)
}
function removeRecord(task){
 const d=day(task.dayKey)
 d.tasks=d.tasks.filter(x=>x.id!==task.id)
}
function toggleRecord(id){
 const task=periodTasks().find(t=>t.id===id)
 if(!task)return
 const {start,end}=spanFor(selected)
 if(!task.done&&start>today()){toast('This '+scope+' hasn’t started yet.');return}
 const {dayKey,...t}=task
 const completed=scope!=='day'&&today()<=end?today():selected
 removeRecord(task)
 t.done=!t.done
 t.doneAt=t.done&&completed===today()?stamp():''
 touch(t.done?completed:dayKey).tasks.push(t)
 save(t.done?cheer('Task complete'): 'Task reopened')
}
function task(id){
 const t=periodTasks().find(a=>a.id===id),ps=['Must do','Normal','If time']
 const html=textField('What needs to get done?',t?.text??draft[draftKey()])+choice('Task list','scope',periodNames,periodNames[periods.indexOf(scope)])+
 field('Date','date',t?.dayKey||selected,'type="date" required min="1901-01-01" max="9998-12-31"')+
 '<div id="spanHint" class="hint"></div>'+`<div class="row">${field('Time (optional)','time',t?.time,'type="time"')}${choice('Priority','p',ps,ps[(t?.p||1)-1])}</div>`
 modal(t?'Edit task':'New task',html,f=>{
  if(!f.text.trim())return
  const next=periods[periodNames.indexOf(f.scope)],period=spanFor(f.date,next)
  if(t)removeRecord(t);else draft[draftKey()]=''
  const keepDone=!!t?.done&&period.start<=today()
  const k=keepDone&&f.date>today()?today():f.date
  touch(k).tasks.push({id:id||uid(),text:f.text.trim(),scope:next,p:ps.indexOf(f.p)+1,time:next==='day'?f.time:'',done:keepDone,doneAt:keepDone&&t.dayKey===k?t.doneAt||'':''})
  scope=next
  if(selected<period.start||selected>period.end)go(k)
  save('Saved to '+spanText(k))
 },'Save task',t?'deleteTask:'+id:'')
 const form=dlg.querySelector('form'),fields=form.elements
 function previewPeriod(){
  const kind=periods[periodNames.indexOf(fields.scope.value)],k=fields.date.value
  fields.time.parentElement.hidden=kind!=='day'
  if(!k||!fields.date.validity.valid)return
  $('#spanHint').textContent=kind==='day'?'':'Any date in the '+kind+' selects the whole period · '+spanText(k,kind)
  if(t?.done&&spanFor(k,kind).start>today())$('#spanHint').textContent+=' Moving to a future period will reopen this task.'
 }
 form.onchange=previewPeriod;previewPeriod()
}

// Derive growth from real entries. Reopening a task or correcting minutes undoes credit.
const growthSteps=[0,1,4,9,16,25],trees=['Seedling','Sprout','Sapling','Young tree','Blossom','Fruit tree']
function garden(){
 let tasks=0,mins=0
 for(const d of Object.values(db.days)){tasks+=total(d,3);mins+=total(d,2)}
 const points=tasks+Math.floor(mins/15),grown=Math.floor(points/25)
 const progress=points>0&&points%25===0?25:points%25
 const stage=growthSteps.filter(n=>progress>=n).length-1
 return {tasks,mins,points,grown,progress,stage}
}
function cheer(what){
 const g=garden(),gain=g.points-(shownPoints??g.points)
 if(gain<=0)return what
 if(g.progress===25)return 'Your tree is bearing fruit! Take a moment to enjoy it.'
 if(growthSteps.includes(g.progress))return what+' · Your tree grew!'
 return what+' · +'+gain+' growth '+(gain===1?'point':'points')
}
let shownPoints=null
function gardenCard(){
 const g=garden(),grew=shownPoints!==null&&g.points>shownPoints
 shownPoints=g.points
 const line=g.progress===25?'A new seed is waiting.':g.points===0?'One small task starts your tree.':g.grown?g.grown+' grown · '+g.points+' points':(growthSteps[g.stage+1]-g.progress)+' to the next stage'
 return `<section class="panel garden ${grew?'grew':''}">
 <button class="tree-button" data-act="garden" aria-label="Open my grove"><canvas width="420" height="360" data-tree="${g.stage}" aria-hidden="true"></canvas></button>
 <div class="garden-copy"><div class="between"><h2>My grove</h2><button data-act="garden" class="view-tree">View</button></div>
 <div class="between tree-stage"><span>${trees[g.stage]}</span><span>${g.progress}/25</span></div><div class="meter"><i style="width:${4*g.progress}%"></i></div>
 <p>${line}</p><button class="pause" data-act="pause">${ico('moon',15)} Take a quiet pause</button></div></section>`
}
function gardenDetails(){
 const g=garden(),next=g.progress===25?1:growthSteps[g.stage+1]-g.progress
 modal('My grove',`<div class="grove-scene"><canvas width="600" height="480" data-tree="${g.stage}" aria-label="${trees[g.stage]}"></canvas></div>
 <div class="between"><h3>${trees[g.stage]}</h3><b>${g.progress}/25</b></div><div class="meter"><i style="width:${g.progress*4}%"></i></div>
 <p class="hint">${g.progress===25?'This tree is fully grown. The next point plants a new seedling.':next+' more '+(next===1?'point':'points')+' until the next stage.'}</p>
 <div class="grove-totals">${[['Tasks done',g.tasks],['Focus time',unit(g.mins,2)],['Trees grown',g.grown]].map(([k,n])=>`<div><b>${n}</b><small>${k}</small></div>`).join('')}</div>
 <p><b>${g.points} lifetime points</b></p><p class="hint">Each completed task and every 15 saved focus minutes earn one point. ${15-g.mins%15} more focus minutes earn the next one. Corrections update your total. Rest days never cost you points.</p>
 <button type="button" class="primary" data-act="pause">Take a quiet pause</button>`)
 drawTrees(dlg)
}
let pauseLoop
function pause(){
 clearInterval(pauseLoop)
 modal('A quiet moment',`<div class="grove-scene quiet"><canvas width="600" height="480" data-tree="${garden().stage}" aria-label="Your tree"></canvas></div>
 <div class="pause-text"><h3 id="pauseTitle">Let your shoulders relax.</h3><p class="hint" id="pauseSeconds">30 seconds</p><button type="button" class="primary" data-act="close">Back to my plan</button></div>`)
 drawTrees(dlg)
 const until=Date.now()+30000
 pauseLoop=setInterval(()=>{
  if(!dlg.open||!$('#pauseTitle')){clearInterval(pauseLoop);return}
  const remaining=Math.max(0,Math.ceil((until-Date.now())/1000))
  $('#pauseTitle').textContent=remaining>20?'Let your shoulders relax.':remaining>10?'Breathe at your own pace.':remaining?'It’s okay to slow down.':'One small step is enough.'
  $('#pauseSeconds').textContent=remaining?remaining+' second'+(remaining===1?'':'s'):'Pause complete'
  if(!remaining){clearInterval(pauseLoop);dlg.querySelector('.quiet').classList.remove('quiet')}
 },250)
}
function drawTrees(root){
 root.querySelectorAll('[data-tree]').forEach(el=>drawTree(el,Number(el.dataset.tree)))
}

function banner(d){
 const h=new Date().getHours(),name=db.name?', '+esc(db.name):'';
 const daily=periodTasks(selected,'day')
 const done=daily.filter(t=>t.done).length,left=daily.length-done;
 return `<section class="hero"><canvas aria-hidden="true"></canvas><article><button class="date" data-act="calendar">${ico('planner',17)}${fmt(selected,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</button><h1>Good ${h<12?'morning':h<17?'afternoon':'evening'}${name}.</h1><p>${!daily.length?'What would you like to get done today?':left?`<b>${done} of ${daily.length}</b> daily tasks complete. ${left} to go.`:'Daily tasks complete. Take a moment to enjoy it.'}</p></article></section>`
}
function calendar(){
 const monday=shift(selected,-((date(selected).getDay()+6)%7))
 return `<div class="subhead between"><h1>Planner</h1><div class="controls">${btn('prev','Previous week','left','icon outline')}<input type="date" id="pick" aria-label="Choose day" min="1901-01-01" max="9998-12-31" value="${selected}">${btn('next','Next week','right','icon outline')}</div></div>
 <section class="panel week">${Array.from({length:7},(_,i)=>{let k=shift(monday,i);return `<button class="${k===selected?'active':''}" data-act="date:${k}"><small>${fmt(k,{weekday:'short'})}</small>${date(k).getDate()}<i class="${db.days[k]?'':'off'}"></i></button>`}).join('')}</section>`
}
// View preferences are separate from the journal and its backup format.
let insightMode='analytics';
try{if(localStorage.getItem(dbkey+':view')==='bars')insightMode='bars'}catch{}
function insights(){
 const dates=Array.from({length:range},(_,j)=>shift(today(),j-range+1))
 const days=dates.map(k=>day(k)), previous=dates.map(k=>day(shift(k,-range)))
 const analytics=insightMode==='analytics'
 const lineIcon='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v16h18M6 15l5-6 4 3 6-8"/></svg>'
 const viewButtons=[['analytics','Analytics',lineIcon],['bars','Bar graphs',ico('insights')]]
 const dateLabel=k=>fmt(k,{day:'numeric',month:'short'})
 const spent=days.reduce((n,d)=>n+total(d,1),0)
 const amounts=categories.map(c=>[c,days.reduce((v,d)=>v+d.logs[1].reduce((n,l)=>n+(l.cat===c?l.n:0),0),0)]).sort((a,b)=>b[1]-a[1])
 function trend(values,i){
  const max=Math.max(...values)||1
  const pts=values.map((n,j)=>[4+392*j/(values.length-1),90-80*n/max])
  const path=pts.map(([x,y],j)=>(j?'L':'M')+x+','+y).join(' ')
  const mean=90-80*values.reduce((x,y)=>x+y,0)/values.length/max
  return `<div class="spark"><svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="ink${i}" x1="0%" x2="0%" y1="0%" y2="100%"><stop stop-color="var(--bar)" stop-opacity=".26"/><stop offset="1" stop-color="var(--bar)" stop-opacity=".025"/></linearGradient></defs>
  <path d="M4 10H396 M4 50H396 M4 90H396" stroke="#ebefeb" fill="none"/>
  <path d="${path} L396 95H4Z" fill="url(#ink${i})"/>
  <path d="M4 ${mean}H396" stroke="var(--bar)" stroke-dasharray="4 5" opacity=".68" fill="none"/>
  <path d="${path}" stroke="var(--bar)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"/>
  ${pts.map(([x,y],j)=>range===7||j===pts.length-1?`<circle cx="${x}" cy="${y}" r="3.5" fill="white" stroke="var(--bar)" stroke-width="2"/>`:'').join('')}
  </svg></div><div class="axis">${(range===7?dates:[dates[0],dates[Math.floor(range/2)],today()]).map(k=>`<span>${range===7?fmt(k,{weekday:'short'}):dateLabel(k)}</span>`).join('')}</div>`
 }
 function summary(values,i,sum,before){
  const avg=sum/range,daysActive=values.filter(n=>n>0).length
  const avgText=i===2&&avg>0&&avg<1?'&lt;1 min':i===2?unit(Math.round(avg),i):i===0?unit(avg,i):unit(avg,i)
  const rows=[['Daily average',avgText],['Previous total',unit(before,i)],['Days logged',daysActive+' / '+range]]
  const peak=Math.max(...values),peakDate=dateLabel(dates[values.indexOf(peak)])
  let insight=peak?'Highest day · '+peakDate+' · '+unit(peak,i):'No entries in this period'
  if(i<3&&db.goals[i]&&daysActive){
   const goal=db.goals[i]
   const hits=values.filter(n=>n>0&&(i===1?Math.round(n*100)<=Math.round(goal*100):n>=goal)).length
   insight=`${i===1?'Within '+rupees(goal):'Reached '+unit(goal,i)} on ${hits} of ${daysActive} logged days`
  }else if(i===3){
   const scheduled=days.reduce((n,d)=>n+d.tasks.length,0)
   if(scheduled)insight=`${sum} of ${scheduled} planned tasks completed · ${Math.round(100*sum/scheduled)}%`
   rows[2]=['Active days',daysActive+' / '+range]
  }else if(i===4&&daysActive){
   let streak=0,longest=0
   for(const v of values){streak=v?streak+1:0;longest=Math.max(longest,streak)}
   insight='Longest check-in streak · '+longest+(longest===1?' day':' days')
  }
  return `${trend(values,i)}<div class="figures">${rows.map(([label,v])=>`<div><small>${label}</small><b>${v}</b></div>`).join('')}</div><div class="insight-note">${insight}</div>`
 }
 function bars(values,i){
  const bins=[],size=range===90?5:1
  for(let j=0;j<range;j+=size)bins.push({key:dateLabel(dates[j])+(size===1?'':' – '+dateLabel(dates[j+size-1])),v:values.slice(j,j+size).reduce((a,b)=>a+b,0)})
  const max=Math.max(...bins.map(b=>b.v))||1,peak=bins.find(b=>b.v===max)
  return `<div class="plot">${bins.map(b=>`<button data-act="bar" title="${b.key} · ${unit(b.v,i)}" aria-label="${b.key} · ${unit(b.v,i)}"><span class="bar" style="opacity:${b.v?1:0};height:${100*b.v/max}%"></span></button>`).join('')}</div>
  <div class="axis ${range===7?'seven':''}">${(range===7?dates:[dates[0],dates[Math.floor(range/2)],today()]).map(k=>`<span>${fmt(k,range===7?{weekday:'short'}:undefined)}</span>`).join('')}</div>
  <div class="readout" aria-live="polite">${peak?'Peak · '+peak.key+' · '+unit(max,i):'No entries in this period'}</div>`
 }
 return `<div class="between subhead"><div><h1>Insights</h1><p class="sub">${dateLabel(dates[0])} – ${dateLabel(today())} · Compared with the previous ${range} days</p></div>
 <div class="group" role="group" aria-label="Date range">${[7,30,90].map(r=>`<button class="${range===r?'active':''}" aria-pressed="${range===r}" data-act="range:${r}">${r} days</button>`).join('')}</div></div>
 <div class="between chart-tools"><div class="modes" role="group" aria-label="Insights view">${viewButtons.map(([id,title,icon])=>`<button data-act="mode:${id}" aria-pressed="${insightMode===id}">${icon}${title}</button>`).join('')}</div>
 <span class="hint">${analytics?'<i class="dash"></i> Dashed line shows the daily average':range===90?'Select a bar for its five-day total':'Select a bar for its daily total'}</span></div>
 <div class="charts">${labels.map((label,i)=>{
 const values=days.map(d=>total(d,i)),sum=values.reduce((a,b)=>a+b,0),before=previous.reduce((a,d)=>a+total(d,i),0)
 const diff=Math.round((sum-before)*100)/100
 const change=before?(!diff?'No change':unit(Math.abs(diff),i)+(diff>0?' more':' less')):'No previous total'
 const percentage=before&&diff?((diff>0?'+':'−')+format(Math.abs(diff)*100/before)+'%'):''
 return `<section class="panel chart" style="--bar:${['#478bbd','#cb853d','#9073cf','#32775e','#69924b'][i]}">
 <div class="label"><span class="badge ${(kinds[i]||'')+' metric-'+i}">${ico(kinds[i]||'check')}</span>${label}</div>
 <div class="metricrow"><div class="value">${unit(sum,i)}</div>${percentage?`<span class="diff">${percentage}</span>`:''}</div>
 <div class="sub">${change}${!analytics?' · '+(range===90?'5-day totals':'Daily totals'):''}</div>
 ${analytics?summary(values,i,sum,before):bars(values,i)}
 <details><summary>Daily breakdown</summary>${dates.map((k,j)=>`<div class="between line"><button data-act="date:${k}">${dateLabel(k)}</button>${unit(values[j],i)}</div>`).join('')}</details></section>`
 }).join('')}
 <section class="panel chart"><div class="label"><span class="badge money">${ico('money')}</span>Spending by category</div>
 ${amounts.map(([c,n])=>`<div class="between line"><div class="grow">${c} ${analytics&&spent?`<small>· ${Math.round(100*n/spent)}%</small>`:''}<div class="category"><i style="width:${spent?100*n/spent:0}%"></i></div></div><b>${rupees(n)}</b></div>`).join('')}
 </section></div>
 <p class="hint note">Totals include today. Days without entries count as zero in averages. Goal comparisons use your current targets and only days with a positive entry. Open a date in Daily breakdown to edit it.</p>`
}

function render(){
 view=['planner','insights'].includes(location.hash.slice(1))?location.hash.slice(1):'today'
 if(view==='today')selected=today()
 $('nav').innerHTML=['today','planner','insights'].map((k,i)=>`<a class="${view===k?'selected':''}" href="#${k}" ${view===k?'aria-current="page"':''}>${ico(k)}${['Today','Planner','Insights'][i]}</a>`).join('')
 $('.avatar').textContent=db.name?db.name.trim().split(/\s+/).map(n=>n[0]).slice(0,2).join('').toUpperCase():'ME'
 $('#gear').innerHTML=ico('settings',22)
 const d=day()
 main.innerHTML=view==='insights'?insights():(view==='today'?banner(d):calendar())+(selected<=today()?cards(d):'')+plan(d)
 if($('.hero canvas'))landscape($('.hero canvas'))
 document.querySelectorAll('[data-spot]').forEach(spot);drawTrees(main);clock()
}
function go(k){selected=k;if(location.hash==='#planner')render();else location.hash='planner'}
window.onhashchange=()=>{dlg.close();render();window.scrollTo(0,0)}
window.onresize=()=>{if($('.hero canvas'))landscape($('.hero canvas'))}

const categories=['Food','Travel','Study','Shopping','Bills','Other'];
function modal(title,html,submit,action='Save',del=''){
 dlg.innerHTML=`<div class="between"><h2 id="dialog-title">${esc(title)}</h2>${btn('close','Close','close')}</div><form>${html}${submit?`<div class="actions">${del?`<button type="button" class="danger" data-act="${del}">Delete</button>`:''}<button class="outline" type="button" data-act="close">Cancel</button><button class="primary" type="submit">${action}</button></div>`:''}</form>`
 if(submit)dlg.querySelector('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.querySelector('[autofocus]')?.focus()
}
const field=(label,name,value='',attrs='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
const choice=(title,name,options,chosen)=>`<label>${title}<select name="${name}">${options.map(o=>`<option ${o===chosen?'selected':''}>${o}</option>`).join('')}</select></label>`
const textField=(label,v='')=>field(label,'text',v,'autofocus required maxlength="150" pattern=".*\\S.*"')
function habit(id){
 let h=db.habits.find(a=>a.id===id)
 modal(h?'Edit daily habit':'New daily habit',textField('Habit name',h?.name)+'<p class="hint">This recurring list appears on every day. Removing a habit keeps previous check-ins in Insights.</p>',f=>{
 if(h)h.name=f.text.trim();else db.habits.push({id:uid(),name:f.text.trim()})
 save('Habits updated')
 },'Save habit',h?'deleteHabit:'+id:'')
}
function log(i){
 const d=day()
 modal(labels[i],`<p class="hint">${fmt(selected)} · ${unit(total(d,i),i)}${db.goals[i]?' / '+unit(db.goals[i],i):''}</p>
 <div class="row">${i===0?'<button class="tint" type="button" data-act="drink">+250 ml</button>':''}<button class="primary" type="button" data-act="add:${i}">${ico('plus',16)} ${['Custom amount','Add expense','Log minutes'][i]}</button>${i===2&&selected===today()?'<button type="button" class="outline" data-act="timer">Timer</button>':''}</div>
 ${d.logs[i].map(e=>`<div class="line"><div class="grow"><b>${unit(e.n,i)}</b><div class="sub">${esc([e.cat,e.note,e.time].filter(Boolean).join(' · '))}</div></div>${btn('add:'+i+':'+e.id,'Edit entry','edit')}</div>`).join('')||'<p class="empty">No entries yet.</p>'}`)
}
const stamp=()=>new Date().toTimeString().slice(0,5)
function entry(i,id){
 let e=day().logs[i].find(l=>l.id===id)
 modal((e?'Edit ':'Add ')+['water','expense','focus time'][i],field(['Water (ml)','Amount (₹)','Focus (minutes)'][i],'n',e?.n,`autofocus type="number" required min="${i===1?.01:1}" step="${i===1?.01:1}" max="${[99999,99999999,1440][i]}"`)+(i===1?choice('Category','cat',categories,e?.cat):'')+field('Note (optional)','note',e?.note,'maxlength="120"')+field('Time','time',e?.time??stamp(),'type="time"'),f=>{
 let item={id:id||uid(),n:Number(f.n),note:f.note,time:f.time,cat:f.cat||''}
 if(e)Object.assign(e,item);else touch().logs[i].push(item)
 save(i===2?cheer('Focus saved'):'Entry saved')
 },'Save entry',e?'deleteLog:'+i+':'+id:'')
}
function ask(title,txt,yes,action='Delete'){
 modal(title,`<p>${esc(txt)}</p>`,yes,action)
}
const elapsed=()=>db.timer?Math.max(0,Math.floor((Date.now()-db.timer.start)/1000)):0;
function clock(){
 const s=elapsed();document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=(s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60))
}
function timer(){
 modal('Focus timer',`<div id="clock" data-clock></div>${db.timer?`<p class="hint">Started ${fmt(db.timer.day)}. Time is saved to the start date, rounded to the nearest minute.</p><div class="row"><button type="button" class="outline" data-act="discard">Discard</button><button type="button" class="primary" data-act="finish">Stop & save</button></div>`:`<div class="row"><button type="button" class="primary" data-act="start">${ico('play',15)} Start session</button><button type="button" class="outline" data-act="add:2">Log manually</button></div>`}`)
 clock()
}
function settings(){
 modal('Settings & data',field('Name for your greeting','name',db.name,'maxlength="30"')+`<h3>Daily targets</h3><p class="hint">Optional. Clear a target to turn it off. Open a tracker to see progress against your target.</p>`+['Water (ml)','Spending limit (₹)','Focus (minutes)'].map((label,i)=>field(label,'g'+i,db.goals[i]||'',`type="number" min="0" max="99999999" step="${i===1?.01:1}"`)).join('')+`<hr><h3>Backups</h3><p class="hint">Saved only in this browser on this device. Export before switching devices or clearing site data. Backup files contain your personal entries.</p>
 <div class="row"><button class="outline" type="button" data-act="export">Export backup</button><button class="outline" type="button" data-act="import">Restore backup</button></div><input id="file" hidden type="file" accept=".json,application/json"><p role="alert" id="error"></p>`,f=>{
 db.name=f.name.trim();db.goals=[0,1,2].map(i=>Number(f['g'+i]));save('Settings saved')
 },'Save settings')
 $('#file').onchange=restore
}
function valid(b){
 const str=(x,n=150)=>typeof x==='string'&&x.length<=n, id=x=>str(x,48)&&/^[a-z0-9]+$/.test(x), validDay=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(date(k))===k
 const array=(a,test)=>Array.isArray(a)&&a.every(test),group=(a,test)=>array(a,x=>id(x.id)&&test(x))&&new Set(a.map(x=>x.id)).size===a.length
 const t=x=>x===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(x)
 return b.v===1&&str(b.name,30)&&array(b.goals,n=>Number.isFinite(n)&&n>=0&&n<=99999999)&&b.goals.length===3&&group(b.habits,h=>str(h.name))&&
 (!b.timer||Number.isSafeInteger(b.timer.start)&&b.timer.start>0&&validDay(b.timer.day))&&
 b.days&&typeof b.days==='object'&&!Array.isArray(b.days)&&Object.entries(b.days).every(([k,d])=>validDay(k)&&str(d.note,5000)&&array(d.checks,id)&&new Set(d.checks).size===d.checks.length&&group(d.tasks,a=>(a.scope===undefined||periods.includes(a.scope))&&str(a.text)&&[1,2,3].includes(a.p)&&t(a.time)&&(!a.doneAt||t(a.doneAt))&&(a.done===undefined||typeof a.done==='boolean'))&&array(d.logs,(items,i)=>group(items,e=>Number.isFinite(e.n)&&e.n>0&&e.n<1e8&&str(e.note)&&t(e.time)&&(i===1?categories.includes(e.cat):e.cat==='')))&&d.logs.length===3)
}
async function restore(ev){
 const file=ev.target.files[0];if(!file)return
 try{
 if(file.size>12000000)throw Error()
 let b=JSON.parse(await file.text());if(!valid(b))throw Error()
 ask('Replace local data?',`This backup contains ${Object.keys(b.days).length} days. All current entries and settings will be replaced. Export your current data first if needed.`,()=>{
 const next=JSON.stringify(b)
 try{if(locked||localStorage.getItem(dbkey)!==saved)throw Error();localStorage.setItem(dbkey,next)}catch{modal('Restore failed','<p>Unable to store backup. Check storage space or reload the page.</p>');return}
 saved=next;db=b;draft={};dlg.close();render();toast('Backup restored')
 },'Replace data')
 }catch{$('#error').textContent='Choose a valid Dayfold JSON backup.';ev.target.value=''}
}
function exportBackup(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}))
 a.download='dayfold-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('[data-act]');if(!el)return
 let [act,id,ref]=el.dataset.act.split(':'),i=Number(id),d=day()
 switch(act){
 case 'close':dlg.close();break
 case 'calendar':go(today());break
 case 'date':if(view==='insights'){const tasks=day(id).tasks.filter(t=>t.done);scope=tasks.length?(tasks[0].scope||'day'):'day'}go(id);break
 case 'next':case 'prev':{let k=shift(selected,act==='next'?7:-7);if(k>='1901-01-01'&&k<='9998-12-31')go(k);break}
 case 'settings':settings();break
 case 'export':exportBackup();break
 case 'import':$('#file').click();break
 case 'scope':scope=id;render();document.querySelector('[data-act="scope:'+id+'"]').focus({preventScroll:true});break
 case 'step':stepPeriod(id==='prev'?-1:1);break
 case 'current':go(today());break
 case 'garden':gardenDetails();break
 case 'pause':pause();break
 case 'task':task(id);break
 case 'habit':habit(id);break
 case 'note':modal('Daily reflection',`<label>Wins, ideas and tomorrow’s priorities<textarea name="note" maxlength="5000" rows="6" autofocus>${esc(d.note)}</textarea></label>`,f=>{touch().note=f.note;save('Reflection saved')});break
 case 'deleteTask':ask('Delete task?','This removes it from the plan.',()=>{const t=periodTasks().find(t=>t.id===id);if(t)removeRecord(t);save('Task deleted')});break
 case 'deleteHabit':ask('Remove daily habit?','This removes it from your recurring list. Past check-ins will remain in Insights.',()=>{db.habits=db.habits.filter(h=>h.id!==id);save('Habit removed')});break
 case 'toggle':toggleRecord(id);break
 case 'tick':touch().checks=d.checks.includes(id)?d.checks.filter(k=>k!==id):[...d.checks,id];save();break
 case 'log':log(i);break
 case 'add':entry(i,ref);break
 case 'deleteLog':ask('Delete entry?','This will update your daily and period totals.',()=>{touch().logs[i]=d.logs[i].filter(l=>l.id!==ref);save('Entry deleted')});break
 case 'drink':touch().logs[0].push({id:uid(),n:250,time:stamp(),note:'',cat:''});save('250 ml added');break
 case 'timer':timer();break
 case 'start':if(!db.timer){db.timer={start:Date.now(),day:today()};save('Focus session started')}break
 case 'discard':ask('Discard session?','No time will be recorded.',()=>{db.timer=null;save('Session discarded')},'Discard');break
 case 'finish':{
 if(!db.timer)break
 let n=Math.round(elapsed()/60)
 if(n<1){modal('Short session','<p>Less than 30 seconds elapsed. Keep going to log a minute or discard this session.</p><button type="button" class="outline" data-act="timer">Back to timer</button>');break}
 if(n>1440){modal('Long session','<p>Session exceeds 24 hours. Discard it and log your focused minutes manually.</p><button type="button" class="outline" data-act="discard">Discard session</button>');break}
 touch(db.timer.day).logs[2].push({id:uid(),n,time:new Date(db.timer.start).toTimeString().slice(0,5),note:'Timer',cat:''});db.timer=null;save(cheer(unit(n,2)+' saved'));break}
 case 'mode':
  insightMode=id
  try{localStorage.setItem(dbkey+':view',id)}catch{}
  render();document.querySelector('[data-act="mode:'+id+'"]').focus({preventScroll:true});break
 case 'range':range=i;render();document.querySelector('[data-act="range:'+id+'"]').focus({preventScroll:true});break
 case 'bar':el.parentElement.querySelector('.chosen')?.classList.remove('chosen');el.classList.add('chosen');el.closest('.chart').querySelector('.readout').textContent=el.title;break
 }
})
main.oninput=e=>{if(e.target.name==='text')draft[draftKey()]=e.target.value}
main.onsubmit=e=>{
 e.preventDefault();if(e.target.id!=='quick')return
 let text=e.target.elements.text.value.trim();if(!text)return
 touch().tasks.push({id:uid(),text,time:'',scope,p:2});draft[draftKey()]='';save('Task added')
}
main.onchange=e=>{if(e.target.id==='pick'&&e.target.value&&e.target.validity.valid)go(e.target.value)}
window.addEventListener('storage',e=>{if(e.key===dbkey&&!locked){if(dlg.open){locked=true;warn('Another tab changed the data. Reload before editing further.');return}saved=e.newValue;db=saved?JSON.parse(saved):init();render()}})
setInterval(()=>{if(db.timer)clock();if(today()!==lastDate&&!dlg.open){lastDate=today();render()}},1000)
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>warn('Offline mode unavailable. Keep an internet connection to reopen this app.'))

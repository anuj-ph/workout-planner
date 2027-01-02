/* The workout page, the logging screen and the page for one exercise. */

/* ---------- Small helpers ---------- */
const idKey=name=>{const x=findEntry(name);return (x?x.name:String(name||'').trim()).toLowerCase()}
const unitOf=name=>units[idKey(name)]||(findEntry(name)||{unit:'reps'}).unit
/* Cardio by the minute and stretches are never loaded; everything else can be. */
function canWeigh(name){const x=findEntry(name);return unitOf(name)!=='min'&&!(x&&x.group==='Stretches')}
function defaultsFor(name){const u=unitOf(name);return u==='min'?[1,10]:(u==='sec'?[2,30]:[3,10])}
const UNIT_LABEL={reps:'Reps',sec:'Seconds',min:'Minutes'}
const UNIT_SHORT={reps:'reps',sec:'sec',min:'min'}
const kg=w=>String(Math.round(w*100)/100)
const readNum=(s,max,dec)=>{
 const n=parseFloat(String(s).replace(',','.'))
 if(!Number.isFinite(n)||n<0||(!dec&&n<1))return null
 return Math.min(max,dec?Math.round(n*100)/100:Math.round(n))
}
const readKg=s=>readNum(s,2000,true), readReps=s=>readNum(s,999,false)
const isDone=s=>!!(s&&s.done)
const doneSets=item=>item.log.filter(isDone)
/* One-rep max by Epley's formula. */
const oneRepMax=s=>s.r>1?s.w*(1+s.r/30):s.w
const oneDp=n=>String(Math.round(n*10)/10)
const isToday=()=>key(day)===key(new Date())
const plural=(n,w)=>n+' '+w+(n===1?'':'s')
function setText(name,s){return s.r+(s.w!=null&&unitOf(name)==='reps'?'':' '+UNIT_SHORT[unitOf(name)])+(s.w==null?'':' x '+kg(s.w)+' kg')}
function amountText(item){return item.sets+' × '+item.reps+' '+UNIT_SHORT[unitOf(item.name)]+(item.weight==null?'':' · '+kg(item.weight)+' kg')}

/* Every day this exercise was done, oldest first. */
function exerciseHistory(name){
 const id=idKey(name),out=[]
 Object.keys(plans).forEach(k=>{
  const mine=plans[k].items.filter(x=>idKey(x.name)===id)
  const sets=mine.flatMap(doneSets)
  if(sets.length)out.push({k,date:parseDate(k),sets,reps:mine[0].reps,note:mine.map(x=>x.note).filter(Boolean)[0]||''})
 })
 return out.sort((a,b)=>a.date-b.date)
}
function lastTime(name){
 const now=parseDate(key(day))
 return exerciseHistory(name).filter(x=>x.date<now).pop()||null
}

/* What an empty box stands for: the plan, else last time, else the set above. */
function suggestion(item,j,prev){
 const was=prev&&prev.sets[Math.min(j,prev.sets.length-1)],above=j?item.log[j-1]:null
 let w=item.weight
 if(w==null&&above&&above.w!=null&&!(prev&&prev.sets[j]))w=above.w
 if(w==null&&was)w=was.w
 if(w==null&&above)w=above.w!=null?above.w:suggestion(item,j-1,prev).w
 return {w:canWeigh(item.name)?(w==null?null:w):null,r:prev&&prev.sets[j]&&prev.reps===item.reps?prev.sets[j].r:item.reps}
}

/* ---------- Sheets that slide up: menus, questions ---------- */
function openSheet(title,text,buttons){
 const bg=document.createElement('div')
 bg.className='modal-bg bottom'
 bg.onclick=e=>{if(e.target===bg)popModal()}
 const box=document.createElement('div')
 box.className='modal'
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',title)
 box.innerHTML='<h2 style="overflow-wrap:anywhere">'+escapeText(title)+'</h2>'+(text?'<p class="sheet-text">'+escapeText(text)+'</p>':'')+'<div class="import-actions"></div>'
 const list=box.lastElementChild
 if(buttons instanceof Node)list.append(buttons)
 else buttons.filter(Boolean).forEach(([label,run,cls])=>{
  const b=document.createElement('button')
  b.type='button';b.className=cls||'soft-btn';b.textContent=label
  b.onclick=()=>{popModal();if(run)run()}
  list.append(b)
 })
 bg.append(box);pushModal(bg)
 return box
}

/* ---------- The workout page ---------- */
function showDay(d){day=d;render()}
function pickDay(){
 const box=document.createElement('div')
 box.innerHTML='<label style="margin:0">Date<input type="date" value="'+isoDay(day)+'"></label><button type="button" class="primary">Show this day</button>'
 const sheet=openSheet('Go to a day','',box)
 box.querySelector('button').onclick=()=>{
  const v=box.querySelector('input').value
  popModal()
  if(v)showDay(parseDate(v))
 }
 return sheet
}
const isoDay=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')

function renderLog(){
 const p=current()
 const label=(isToday()?'Today · ':'')+fmt(day,{weekday:'short',day:'numeric',month:'short',...(day.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})
 const done=p?count(p):0
 main.innerHTML='<div class="wp-hero"><img src="hero.webp" alt="">'
   +'<button type="button" class="round-btn" aria-label="Back" onclick="leaveLog()">'+ICONS.back+'</button>'
   +'<button type="button" class="round-btn right" aria-label="Workout options" onclick="openWorkoutMenu()">'+ICONS.more+'</button>'
   +(p?'<button type="button" class="wp-go" onclick="startLogging()">'+(p.start&&!p.end&&isToday()?'Continue':(done?'Edit Log':'Log Workout'))+'</button>':'')
  +'</div>'
  +'<div class="wp-day"><button type="button" aria-label="Previous day" onclick="showDay(move(day,-1))">‹</button><button type="button" class="wp-date" aria-label="Change day, showing '+escapeText(label)+'" onclick="pickDay()">'+escapeText(label)+'</button><button type="button" aria-label="Next day" onclick="showDay(move(day,1))">›</button></div>'
  +'<h1 class="wp-title">'+escapeText(p?p.title:'Nothing planned')+'</h1>'
  +(p&&done?'<p class="wp-done">'+done+' of '+plural(total(p),'set')+' done'+(p.start&&p.end?' · '+durationText(p.end-p.start):'')+'</p>':'')
  +'<div class="wp-rule"></div>'
 if(!p){
  const box=document.createElement('div')
  box.innerHTML='<p class="sheet-text">'+(templates.length?'Use one of your workouts, or build one for this day.':'Build a workout for this day.')+'</p>'
  templates.forEach(t=>{
   const b=document.createElement('button')
   b.type='button';b.className='wp-row'
   b.innerHTML='<span class="wp-thumb">'+exThumb(t.items[0].name)+'</span><span class="wp-info"><strong>'+escapeText(t.title)+'</strong><small>'+plural(t.items.length,'exercise')+'</small></span>'
   b.onclick=()=>applyTemplateToSelectedDay(t.id)
   box.append(b)
  })
  box.insertAdjacentHTML('beforeend','<button type="button" class="primary" onclick="go(\'editDay\')">+ New workout</button>')
  main.append(box)
  return
 }
 main.insertAdjacentHTML('beforeend','<h2 class="wp-count">'+plural(p.items.length,'Exercise')+'</h2>')
 p.items.forEach((x,i)=>{
  const e=findEntry(x.name),n=doneSets(x).length
  const b=document.createElement('button')
  b.type='button';b.className='wp-row'
  b.innerHTML='<span class="wp-thumb">'+exThumb(x.name)+'</span><span class="wp-info"><strong>'+escapeText(x.name)+'</strong><small>'+escapeText(e?e.muscle:'My own exercise')+(n?' · '+n+' of '+x.sets+' sets':'')+'</small></span>'
  b.onclick=()=>openExercise(x.name,{tab:'progress',swap:name=>swapItem(i,name)})
  main.append(b)
 })
}
function openWorkoutMenu(){
 const p=current()
 openSheet(p?p.title:'This day','',[
  p&&['Edit workout',()=>go('editDay')],
  p&&templates.length&&['Switch to another workout',openTemplateSwitcherModal],
  !isToday()&&['Go to today',()=>showDay(new Date())],
  ['Go to another day',pickDay],
  p&&['Delete this day’s workout',()=>openSheet('Delete this workout?',count(p)?plural(count(p),'logged set')+' will be deleted with it.':'It is removed from this day only.',[
   ['Delete',()=>{delete plans[key(day)];save()},'danger-btn'],['Keep it']]),'danger-btn']
 ])
}

/* ---------- History: every workout, newest first, with the best set of each exercise ---------- */
function leaveLog(){const to=logFrom;logFrom='home';go(to);if(to!=='home')scrollTo(0,historyY)}
/* Heaviest set, then most reps. Without weights, just the most reps or the longest time. */
function bestSet(sets){return sets.reduce((a,b)=>{const x=a.w||0,y=b.w||0;return y>x||(y===x&&b.r>a.r)?b:a})}
function bestText(name,s){return (s.w==null?'':kg(s.w)+'kg x ')+s.r+(unitOf(name)==='reps'?'reps':' '+UNIT_SHORT[unitOf(name)])}
const loggedDays=()=>Object.keys(plans).filter(k=>count(plans[k])).sort((a,b)=>parseDate(b)-parseDate(a))
function renderHistory(){
 const days=loggedDays()
 const head='<div class="hs-head"><button type="button" aria-label="Back" onclick="go(\'home\')">'+ICONS.back+'</button><h1>Workout History</h1>'+(days.length?'<button type="button" id="hsCal" aria-label="Calendar" onclick="openCalendar()">'+ICONS.calendar+'</button>':'')+'</div>'
 if(!days.length){
  main.innerHTML=head+'<div class="empty">'+emptyHistoryArt+'<p>Tick your first set in Log Workout to see it here.</p><button type="button" class="primary" onclick="day=new Date();go(\'log\')">Go to Log Workout</button></div>'
  return
 }
 main.innerHTML=head+days.map(k=>{
  const p=plans[k],did=p.items.filter(x=>doneSets(x).length)
  const when=fmt(parseDate(k),{weekday:'short',day:'numeric',month:'short',year:'numeric'})+(p.start?', '+new Date(p.start).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'')
  return '<button type="button" class="hs-row" data-day="'+k+'"><span class="hs-main"><strong>'+escapeText(p.title)+'</strong><small>'+escapeText(when)+'</small>'
   +'<span class="hs-grid"><i>Exercise</i><i>Best set</i>'+did.slice(0,3).map(x=>{const s=doneSets(x);return '<span>'+s.length+' x '+escapeText(x.name)+'</span><span>'+bestText(x.name,bestSet(s))+'</span>'}).join('')+'</span>'
   +(did.length>3?'<span class="hs-more">+ '+(did.length-3)+' more</span>':'')+'</span><span class="hs-go" aria-hidden="true">›</span></button>'
 }).join('')
 main.querySelectorAll('.hs-row').forEach(b=>{b.onclick=()=>openDay(b.dataset.day)})
}
/* Months from the first workout to now, with a coloured square on each day trained. Opens at the latest. */
function openCalendar(){
 const days=loggedDays(),has=new Map(days.map(k=>[key(parseDate(k)),k])),now=new Date(),first=parseDate(days[days.length-1]),latest=parseDate(days[0])
 const last=latest>now?latest:now
 const bg=document.createElement('div')
 bg.className='ex-page'
 const names=Array.from({length:7},(_,i)=>'<i>'+escapeText(fmt(new Date(2023,0,1+i),{weekday:'short'}))+'</i>').join('')
 // A shade of the app's green for each of the three most used workouts; anything else is outlined.
 const uses={};days.forEach(k=>{const t=plans[k].title.trim();uses[t]=(uses[t]||0)+1})
 const top=Object.keys(uses).sort((a,b)=>uses[b]-uses[a]).slice(0,3),shade=t=>'k'+(top.indexOf(t.trim())+1)
 let html=''
 for(let m=new Date(first.getFullYear(),first.getMonth(),1);m<=last;m=new Date(m.getFullYear(),m.getMonth()+1,1)){
  html+='<h2>'+escapeText(fmt(m,{month:'long',year:'numeric'}))+'</h2><div class="cal-grid">'+names+'<span></span>'.repeat(m.getDay())
  for(let d=new Date(m);d.getMonth()===m.getMonth();d=move(d,1)){
   const k=key(d),now1=k===key(now)?' now':'',c=' class="'+(has.has(k)?shade(plans[has.get(k)].title):'')+now1+'"'
   html+=has.has(k)?'<button type="button"'+c+' data-day="'+has.get(k)+'" aria-label="'+escapeText(fmt(d,{day:'numeric',month:'long'})+', '+plans[has.get(k)].title)+'">'+d.getDate()+'</button>':'<span'+c+'>'+d.getDate()+'</span>'
  }
  html+='</div>'
 }
 bg.innerHTML='<div class="ex-box" role="dialog" aria-modal="true" aria-label="Calendar"><div class="cal-head"><button type="button" aria-label="Close calendar">'+ICONS.close+'</button><h1>Calendar</h1></div><div class="cal-key">'+top.map((t,i)=>'<span><i class="k'+(i+1)+'"></i>'+escapeText(t)+'</span>').join('')+(Object.keys(uses).length>3?'<span><i class="k0"></i>Other</span>':'')+'</div><div class="cal-scroll">'+html+'</div></div>'
 bg.querySelector('.cal-head button').onclick=popModal
 bg.querySelectorAll('[data-day]').forEach(b=>{b.onclick=()=>{popModal();openDay(b.dataset.day)}})
 pushModal(bg)
 const box=bg.querySelector('.cal-scroll');box.scrollTop=box.scrollHeight
}

/* ---------- Logging ---------- */
function durationText(ms){const m=Math.max(1,Math.round(ms/60000));return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function clockText(ms){const s=Math.max(0,Math.floor(ms/1000));return [s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')}
function startLogging(){
 const p=current();if(!p)return
 if(isToday()&&!p.start){p.start=Date.now();delete p.end;persistAll()}
 go('train')
}
let trainTick=null
function renderTrain(){
 const p=current()
 if(!p){go('log');return}
 const when=p.start?fmt(new Date(p.start),{day:'numeric',month:'short',year:'numeric'})+', '+new Date(p.start).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):fmt(day,{weekday:'short',day:'numeric',month:'short',year:'numeric'})
 main.innerHTML='<div class="tr-bar"><button type="button" class="tr-nav" aria-label="Back to the workout" onclick="go(\'log\')">'+ICONS.back+'</button><strong id="trClock">'+(p.start?'':'Log')+'</strong><button type="button" class="tr-finish" onclick="finishLogging()">Finish</button></div>'
  +'<div class="tr-head"><div class="name"><h1>'+escapeText(p.title)+'</h1><small>'+escapeText(when)+'</small></div><button type="button" class="sq-btn" aria-label="Change the order" onclick="openReorder()">'+ICONS.swap+'</button></div>'
  +'<div id="trList"></div>'
  +'<div class="tr-end"><button type="button" class="pill-btn go" onclick="addExercisesToDay()">+ Add Exercises</button><button type="button" class="pill-btn" onclick="finishLogging()">Finish</button><button type="button" class="pill-btn text" onclick="askDiscard()">Discard Workout</button></div>'
  +'<div class="rest-bar" id="restBar" hidden></div>'
 const list=document.getElementById('trList')
 p.items.forEach((x,i)=>list.append(trainBlock(p,i)))
 const paint=()=>{
  const el=document.getElementById('trClock')
  if(!el){clearInterval(trainTick);trainTick=null;return}
  if(p.start)el.textContent=clockText((p.end||Date.now())-p.start)
  paintRest()
 }
 clearInterval(trainTick)
 trainTick=setInterval(paint,500)
 paint()
}
function redrawBlock(i){
 const old=document.querySelectorAll('.tr-ex')[i]
 if(old)old.replaceWith(trainBlock(current(),i))
}
function trainBlock(p,i){
 const item=p.items[i],prev=lastTime(item.name),unit=unitOf(item.name),weigh=canWeigh(item.name)
 const sec=document.createElement('section')
 sec.className='tr-ex'+(weigh?'':' no-kg')
 sec.innerHTML='<div class="tr-name"><button type="button" class="tr-open"><span class="wp-thumb">'+exThumb(item.name)+'</span><strong>'+escapeText(item.name)+'</strong></button><button type="button" class="sq-btn" aria-label="Options for '+escapeText(item.name)+'">'+ICONS.more+'</button></div>'
  +(item.note?'<button type="button" class="tr-note"><span>'+escapeText(item.note)+'</span>'+ICONS.edit+'</button>':'<button type="button" class="tr-note empty">Add a note…</button>')
  +'<div class="tr-grid tr-cols"><span>Set</span><span>Previous</span>'+(weigh?'<span>kg</span>':'')+'<span>'+({reps:'Reps',sec:'Sec',min:'Min'})[unit]+'</span><span aria-hidden="true">✓</span></div>'
  +'<div class="tr-sets"></div><button type="button" class="tr-add">+ Add set</button>'
 const swap=name=>swapItem(i,name),open=()=>openExercise(item.name,{tab:'progress',swap})
 const next=nextUp(item,i,prev)
 if(next){
  const tip=document.createElement('div')
  tip.className='tr-next';tip.innerHTML='<span>'+escapeText(next.text)+'</span><button type="button">'+escapeText(next.go)+'</button>'
  tip.querySelector('button').onclick=next.run
  sec.querySelector('.tr-cols').before(tip)
 }
 sec.querySelector('.tr-open').onclick=open
 sec.querySelector('.tr-note').onclick=()=>editNote(i)
 sec.querySelector('.sq-btn').onclick=()=>openSheet(item.name,'',[
  ['Progress and instructions',open],
  findEntry(item.name)&&['Swap for a variation',()=>openExercise(item.name,{tab:'more',swap})],
  item.sets>1&&['Remove the last set',()=>{item.sets--;item.log.length=item.sets;persistAll();redrawBlock(i)}],
  ['Remove this exercise',()=>{
   const drop=()=>{p.items.splice(i,1);if(p.items.length)save();else{delete plans[key(day)];persistAll();go('log')}}
   const n=doneSets(item).length
   if(n||p.items.length===1)openSheet('Remove '+item.name+'?',[n&&plural(n,'logged set')+' will be deleted.',p.items.length===1&&'It is the only exercise, so the workout goes too.'].filter(Boolean).join(' '),[['Remove',drop,'danger-btn'],['Keep it']])
   else drop()
  },'danger-btn']
 ])
 sec.querySelector('.tr-add').onclick=()=>{
  if(item.sets>=30)return
  item.sets++;item.log.push(null);persistAll();redrawBlock(i)
 }
 const rows=sec.querySelector('.tr-sets'),paints=[]
 for(let j=0;j<item.sets;j++){
  const was=prev&&prev.sets[j]
  const row=document.createElement('div')
  row.className='tr-grid tr-set'
  const field=(f,label,mode)=>'<input data-f="'+f+'" inputmode="'+mode+'" maxlength="7" autocomplete="off" aria-label="'+label+', set '+(j+1)+' of '+escapeText(item.name)+'">'
  row.innerHTML='<strong>'+(j+1)+'</strong><span class="tr-prev">'+(was?(was.w==null?'':kg(was.w)+'kg x ')+was.r+UNIT_SHORT[unit]:'–')+'</span>'
   +(weigh?field('w','Weight in kg','decimal'):'')+field('r',UNIT_LABEL[unit],'numeric')
   +'<button type="button" class="tr-tick" aria-label="Set '+(j+1)+' of '+escapeText(item.name)+' done">'+ICONS.tick+'</button>'
  const inputs=[...row.querySelectorAll('input')],tick=row.querySelector('.tr-tick')
  const paint=()=>{
   const s=item.log[j],hint=suggestion(item,j,prev)
   row.classList.toggle('done',isDone(s))
   tick.setAttribute('aria-pressed',isDone(s)?'true':'false')
   inputs.forEach(el=>{
    const f=el.dataset.f,v=s&&s[f]
    el.placeholder=hint[f]==null?'–':(f==='w'?kg(hint.w):hint.r)
    if(document.activeElement!==el)el.value=v==null?'':(f==='w'?kg(v):v)
   })
  }
  paints.push(paint)
  inputs.forEach(el=>{
   el.oninput=()=>{
    const f=el.dataset.f,v=f==='w'?readKg(el.value):readReps(el.value)
    const s=item.log[j]||{r:null,w:null,done:false}
    if(s.done&&f==='r'&&v==null)return
    s[f]=v
    item.log[j]=s.r==null&&s.w==null&&!s.done?null:s
    persistAll();paints.forEach(fn=>fn())
   }
   el.onfocus=()=>el.select()
   el.onblur=()=>setTimeout(paint)
   el.onkeydown=e=>{if(e.key==='Enter')el.blur()}
  })
  tick.onclick=()=>{
   const s=item.log[j]
   if(isDone(s))s.done=false
   else{
    const hint=suggestion(item,j,prev)
    item.log[j]={r:s&&s.r!=null?s.r:hint.r,w:s&&s.w!=null?s.w:hint.w,done:true}
    unlockBeep()
    const tip=sec.querySelector('.tr-next');if(tip)tip.remove()
    if(isToday()&&!p.end&&count(p)<total(p))startRest()
    else stopRest()
   }
   persistAll();paints.forEach(fn=>fn())
  }
  rows.append(row)
 }
 paints.forEach(fn=>fn())
 return sec
}
function editNote(i){
 const item=current().items[i],box=document.createElement('div')
 box.innerHTML='<textarea rows="3" maxlength="300" aria-label="Note" placeholder="Seat height, grip, how it felt…"></textarea><button type="button" class="primary">Save note</button>'
 const t=box.querySelector('textarea')
 t.value=item.note||''
 openSheet(item.name,'This note comes back next time you log it.',box)
 box.querySelector('button').onclick=()=>{item.note=t.value.trim();persistAll();popModal();redrawBlock(i)}
 requestAnimationFrame(()=>requestAnimationFrame(()=>t.focus()))
}
function openReorder(){
 const p=current(),box=document.createElement('div')
 const draw=()=>{
  box.innerHTML=''
  p.items.forEach((x,i)=>{
   const row=document.createElement('div')
   row.className='row order-row'
   row.innerHTML='<strong class="name">'+escapeText(x.name)+'</strong><button type="button" class="order-btn" aria-label="Move '+escapeText(x.name)+' up">↑</button><button type="button" class="order-btn" aria-label="Move '+escapeText(x.name)+' down">↓</button>'
   row.querySelectorAll('button').forEach((b,n)=>{
    const to=n?i+1:i-1
    b.disabled=to<0||to>=p.items.length
    b.onclick=()=>{p.items.splice(to,0,p.items.splice(i,1)[0]);persistAll();draw()}
   })
   box.append(row)
  })
 }
 draw()
 const wrap=document.createElement('div')
 wrap.append(box)
 wrap.insertAdjacentHTML('beforeend','<button type="button" class="primary">Done</button>')
 wrap.lastElementChild.onclick=popModal
 openSheet('Change the order','',wrap)
 modalStack[modalStack.length-1]._onClose=()=>setTimeout(()=>{if(screen==='train'){const y=scrollY;render();scrollTo(0,y)}})
}
function addExercisesToDay(){
 openExercisePicker(chosen=>{
  const p=current()
  chosen.forEach(x=>p.items.push(withLastNote(exercise(x.name,...defaultsFor(x.name)))))
  const y=scrollY;save();scrollTo(0,y)
 })
}
function finishLogging(){
 const p=current(),left=total(p)-count(p)
 const end=()=>{
  stopRest()
  if(p.start&&!p.end&&isToday())p.end=Date.now()
  persistAll();go('log')
 }
 if(!left){end();return}
 openSheet('Finish workout?',(left===1?'1 set is':left+' sets are')+' not ticked, so '+(left===1?'it':'they')+' won’t be counted.',[['Finish',end,'primary'],['Keep going']])
}
function askDiscard(){
 openSheet('Discard this workout?','Ticked sets and weights for this day are deleted. The exercises stay planned.',[
  ['Discard',()=>{
   const p=current()
   p.items.forEach(x=>{x.log=Array(x.sets).fill(null)})
   delete p.start;delete p.end
   stopRest();persistAll();go('log')
  },'danger-btn'],['Keep it']])
}

/* Rest between sets: starts on a tick, and the length he sets is remembered. */
let restEnds=0
const restLength=()=>{const n=Number(localStorage.getItem('rest'));return n>=15&&n<=600?n:90}
function startRest(){restEnds=Date.now()+restLength()*1000;paintRest()}
function stopRest(){restEnds=0;paintRest()}
function changeRest(by){
 const next=Math.min(600,Math.max(15,restLength()+by))
 restEnds+=(next-restLength())*1000
 localStorage.setItem('rest',next);paintRest()
}
function paintRest(){
 const bar=document.getElementById('restBar')
 if(!bar)return
 // Measured from the clock, so it is still right after the screen has been off.
 const left=Math.ceil((restEnds-Date.now())/1000)
 if(restEnds&&left<=0){if(left>-5)beep();restEnds=0}
 bar.hidden=!restEnds
 if(!restEnds)return
 if(!bar.firstChild)bar.innerHTML='<span>Rest</span><strong></strong><button type="button" aria-label="15 seconds less" onclick="changeRest(-15)">−15</button><button type="button" aria-label="15 seconds more" onclick="changeRest(15)">+15</button><button type="button" onclick="stopRest()">Skip</button>'
 bar.querySelector('strong').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
}

/* ---------- One exercise: progress and instructions ---------- */
const RANGES=[['1m','Last month',1],['3m','Last 3 months',3],['6m','Last 6 months',6],['1y','Last year',12],['all','All time',0]]
function openExercise(name,opts={}){
 const entry=findEntry(name)
 name=entry?entry.name:name
 const bg=document.createElement('div')
 bg.className='ex-page'
 bg.innerHTML='<div class="ex-box" role="dialog" aria-modal="true" aria-label="'+escapeText(name)+'"><div class="ex-bar"><button type="button" class="tr-nav" id="exClose" aria-label="Close">'+ICONS.close+'</button><h1>'+escapeText(name)+'</h1><button type="button" class="tr-nav" id="exGear" aria-label="Exercise settings">'+ICONS.gear+'</button></div>'
  +'<div class="ex-tabs" role="tablist"><button type="button" role="tab" data-tab="progress">My Progress</button><button type="button" role="tab" data-tab="how">Instructions</button>'+(entry?'<button type="button" role="tab" data-tab="more">Variations</button>':'')+'</div><div class="ex-body"></div></div>'
 const body=bg.querySelector('.ex-body')
 let closeGuide=null
 const dropGuide=()=>{if(closeGuide){closeGuide();closeGuide=null}}
 let tab=opts.tab||'how'
 const draw=()=>{
  dropGuide()
  bg.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab?'true':'false'))
  body.innerHTML='';body.scrollTop=0
  if(tab==='how')closeGuide=drawInstructions(body,name,entry,opts)
  else if(tab==='more')drawVariations(body,entry,opts)
  else drawProgress(body,name,draw)
 }
 bg.querySelectorAll('[data-tab]').forEach(b=>{b.onclick=()=>{tab=b.dataset.tab;draw()}})
 bg.querySelector('#exClose').onclick=popModal
 bg.querySelector('#exGear').onclick=()=>openSheet(name,'',[
  entry&&[isFav(name)?'Remove from favourites':'Add to favourites',()=>{toggleFav(name,false);syncBackgroundFavUI(name,isFav(name))}],
  ['Counted in '+UNIT_LABEL[unitOf(name)].toLowerCase(),()=>openSheet('Count '+name+' in','',Object.keys(UNIT_LABEL).map(u=>[UNIT_LABEL[u]+(u===unitOf(name)?' ✓':''),()=>{units[idKey(name)]=u;persistAll();draw()}]))]
 ])
 bg._onClose=()=>{
  dropGuide()
  if(bg._changed)setTimeout(()=>{const y=scrollY;render();scrollTo(0,y)})
 }
 body._changed=()=>{bg._changed=true}
 pushModal(bg)
 draw()
}

/* Easier and harder steps, then other versions of the same exercise. opts.swap puts one in the workout instead. */
const stepGoal=(name,at)=>unitOf(name)==='reps'?'3 sets of '+at:(unitOf(name)==='sec'?'3 holds of 30 seconds':'30 minutes')
function drawVariations(body,entry,opts){
 const box=document.createElement('div'),ladder=ladderOf(entry),all=variationsOf(entry)
 box.className='ex-text'
 const row=(x,step)=>{
  const here=x===entry,r=document.createElement('div')
  r.className='va-row'+(here?' here':'')
  r.innerHTML='<button type="button" class="va-open"'+(here?' aria-current="true"':'')+'>'+(step?'<span class="va-step">'+step+'</span>':'')+'<span class="wp-thumb">'+exThumb(x.name)+'</span><span class="wp-info"><strong>'+escapeText(x.name)+'</strong><small>'+(here?'You are here':escapeText(x.equipment||'No equipment'))+'</small></span></button>'
   +(opts.swap&&!here?'<button type="button" class="va-use" aria-label="Use '+escapeText(x.name)+' instead">Use</button>':'')
  if(!here)r.querySelector('.va-open').onclick=()=>openExercise(x.name,{tab:'how',swap:opts.swap})
  const use=r.querySelector('.va-use');if(use)use.onclick=()=>{closeAllModals();opts.swap(x.name)}
  return r
 }
 if(ladder){
  box.insertAdjacentHTML('beforeend','<h3>'+escapeText(ladder.name)+' progression</h3><p>Easiest first.'+(ladder.i<ladder.steps.length-1?' Move on from '+escapeText(entry.name)+' when you can do '+stepGoal(entry.name,ladder.at)+' with good form.':' This is the hardest step.')+'</p>')
  ladder.steps.forEach((n,i)=>box.append(row(findEntry(n),i+1)))
 }
 const rest=all.filter(x=>!(ladder&&ladder.steps.includes(x.name)))
 if(rest.length){
  box.insertAdjacentHTML('beforeend','<h3>'+(ladder?'Other variations':'Variations')+'</h3><p>'+plural(rest.length,'version')+' of this movement with a different grip, position or equipment. Each one keeps its own log.</p>')
  const list=document.createElement('div');box.append(list)
  const more=n=>{
   rest.slice(n,n+12).forEach(x=>list.append(row(x)))
   if(rest.length>n+12){
    const b=document.createElement('button');b.type='button';b.className='soft-btn';b.style.cssText='width:100%;margin-top:12px';b.textContent='Show more ('+(rest.length-n-12)+')'
    b.onclick=()=>{b.remove();more(n+12)};list.append(b)
   }
  }
  more(0)
 }
 if(!ladder&&!rest.length)box.innerHTML='<div class="no-guide"><p>There are no other versions of this one in the list.</p></div>'
 body.append(box)
}
/* Put another exercise in the place of item i. Sets already ticked stay with the old one. */
function swapItem(i,name){
 const p=current(),item=p.items[i],done=doneSets(item).length,next=withLastNote(exercise(name,...defaultsFor(name)))
 next.sets=Math.max(1,item.sets-done);next.log=Array(next.sets).fill(null)
 if(unitOf(name)===unitOf(item.name))next.reps=item.reps
 if(done){
  item.log=item.log.filter(isDone);item.sets=done
  p.items.splice(i+1,0,next)
 }else p.items[i]=next
 const y=scrollY;save();scrollTo(0,y)
}
/* What to try today, when last time he did every planned set in full: more weight, or the next step up. */
function nextUp(item,i,prev){
 if(!prev||doneSets(item).length||prev.sets.length<item.sets||prev.sets.some(s=>s.r<item.reps))return null
 const entry=findEntry(item.name),w=Math.min(...prev.sets.map(s=>s.w==null?0:s.w)),did='Last time you did all '+prev.sets.length+' × '+item.reps
 if(w>0){
  if(!canWeigh(item.name)||(item.weight!=null&&item.weight>w))return null
  const gear=entry&&entry.equipment||'',to=w+(/dumbbell|kettlebell/i.test(gear)?2:(entry&&entry.group==='Legs & Glutes'?5:2.5))
  return {text:did+' at '+kg(w)+' kg. Ready for '+kg(to)+' kg?',go:'Use '+kg(to)+' kg',run(){item.weight=to;persistAll();redrawBlock(i)}}
 }
 const l=ladderOf(entry);if(!l||l.i===l.steps.length-1)return null
 const unit=unitOf(item.name),need=unit==='reps'?l.at:30
 if(prev.sets.length<3&&unit!=='min'||prev.sets.some(s=>s.r<need))return null
 const to=l.steps[l.i+1]
 return {text:'You did '+stepGoal(item.name,need)+' last time. Ready for the next step, '+to+'?',go:'Switch',run(){swapItem(i,to)}}
}

/* Returns what to call when the page closes, to free the 3D view. */
function drawInstructions(body,name,entry,opts){
 const guide=entry&&entry.guide,stage=document.createElement('div'),text=document.createElement('div')
 const info=(k,v)=>v?'<h3>'+k+'</h3><p>'+escapeText(v)+'</p>':''
 const para=(t,d)=>'<p>'+(t?'<strong>'+escapeText(t)+':</strong> ':'')+escapeText(d)+'</p>'
 text.className='ex-text'
 const draw=()=>{
  const x=entry&&typeof STEPS!=='undefined'&&STEPS[entry.name]||{},own=entry&&entry.own,near=guide&&guide.near
  const works=entry&&(guide&&guide.gear.kind==='move'&&(!near||MUSCLE_FIX[entry.name])?[...new Set([...guide.primary,...guide.secondary].map(m=>MUSCLE_NAMES[m]))].filter(Boolean).join(', '):entry.muscle)
  const note=near?(x.s?'The 3D shows the closest movement we have, not this exact one. Follow the steps below.':'The 3D and steps show the closest movement we have, not this exact one.'):''
  const steps=x.s&&!own?x.s.map((s,i)=>para(i+1,s)).join('')+(x.t&&x.t.length?'<h3>Tips</h3>'+x.t.map(s=>para('',s)).join(''):''):guide?guide.steps.map(([t,d])=>para(t,d)).join(''):''
  const from=x.m?'Name matched with '+x.m.join(', ')+'.'+(x.o&&!own?' Steps from Open Exercises Dataset, CC BY 4.0.':''):(entry?'Not matched with a published source.':'')
  text.innerHTML=(note?'<p class="near-note">'+note+'</p>':'')
   +(guide||steps?'':'<div class="no-guide"><span class="thumb-custom">'+ICONS.dumbbell+'</span><p>'+(entry?'There is no 3D guide or written steps for this one yet.':'This is your own exercise, so there is no guide for it.')+'</p></div>')
   +(!guide&&steps?'<p class="near-note">There is no 3D for this one.</p>':'')
   +info('Equipment',entry&&entry.equipment)+info('Works',works)
   +(steps?'<h3>'+(near&&!x.s?'Steps for the movement shown':'Instructions')+'</h3>'+steps:'')
   +(guide&&!near?'':'<button type="button" class="soft-btn find-video">Find a video on YouTube</button>')
   +(from?'<p class="source-line">'+from+'</p>':'')
  const b=text.querySelector('.find-video')
  if(b)b.onclick=()=>{
   if(window.AndroidAssets&&AndroidAssets.findVideo)AndroidAssets.findVideo(name)
   else window.open('https://www.youtube.com/results?search_query='+encodeURIComponent('how to '+name),'_blank','noopener')
  }
 }
 body.append(stage,text)
 let open=true
 if(entry)loadSteps().catch(()=>{}).then(()=>{if(open)draw()})
 else draw()
 const free=guide?mountGuide(stage,guide,opts):null
 return ()=>{open=false;if(free)free()}
}

let progressRange='3m'
function drawProgress(body,name,redraw){
 const all=exerciseHistory(name),unit=unitOf(name),weigh=canWeigh(name),id=idKey(name)
 const anyKg=all.some(d=>d.sets.some(s=>s.w!=null)),anyBare=all.some(d=>d.sets.some(s=>s.w==null))
 const kinds=weigh?['w',unit==='reps'&&'m',(anyBare||unit!=='reps')&&'r'].filter(Boolean):['r']
 let kind=weigh&&(anyKg||!all.length)?'w':'r'
 const names={w:'Weight',m:'1RM',r:UNIT_LABEL[unit]}
 body.innerHTML='<div class="pg-ctrl"><div class="pg-seg" role="group" aria-label="What to show">'+kinds.map(k=>'<button type="button" data-k="'+k+'">'+names[k]+'</button>').join('')+'</div>'
  +'<select aria-label="Period">'+RANGES.map(([v,t])=>'<option value="'+v+'"'+(v===progressRange?' selected':'')+'>'+t+'</option>').join('')+'</select></div>'
  +'<div class="pg-chart"></div><div class="pg-stats"></div>'
  +'<div class="row pg-hist"><h2>Log History</h2><button type="button" class="pg-add">Add Log</button></div><div class="pg-list"></div>'
 const val=s=>kind==='r'?s.r:(s.w==null?null:(kind==='w'?s.w:oneRepMax(s)))
 const suffix=()=>kind==='r'?UNIT_SHORT[unit]:'kg'
 const better=(a,b)=>!b||val(a)>val(b)||(val(a)===val(b)&&kind==='w'&&a.r>b.r)?a:b
 const draw=()=>{
  body.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kind?'true':'false'))
  let best=null
  const points=all.map(d=>{
   const top=d.sets.filter(s=>val(s)!=null).reduce((a,s)=>better(s,a),null)
   if(top)best=better(top,best)
   return top&&{t:+d.date,v:val(top)}
  }).filter(Boolean)
  const months=RANGES.find(r=>r[0]===progressRange)[2],now=new Date()
  const from=months?+new Date(now.getFullYear(),now.getMonth()-months,now.getDate()):0
  const goal=(goals[id]||{})[kind]
  drawChart(body.querySelector('.pg-chart'),points.filter(x=>x.t>=from),goal,suffix(),months?from:null)
  const stats=body.querySelector('.pg-stats')
  stats.innerHTML='<button type="button"><strong>'+(goal?oneDp(goal)+' '+suffix():'Not Set')+'</strong><small>Goal</small></button><div><strong>'+(best?(kind==='w'?setText(name,best):oneDp(val(best))+' '+suffix()):'–')+'</strong><small>'+(kind==='m'?'Estimated best':'Personal best')+'</small></div>'
  stats.firstElementChild.onclick=()=>{
   const box=document.createElement('div')
   box.innerHTML='<label style="margin:0">'+names[kind]+' in '+suffix()+'<input inputmode="decimal" maxlength="7" value="'+(goal||'')+'"></label><button type="button" class="primary">Save goal</button>'
   openSheet('Your goal','Leave it empty for no goal.',box)
   box.querySelector('button').onclick=()=>{
    const v=readKg(box.querySelector('input').value),g=goals[id]||(goals[id]={})
    if(v)g[kind]=v;else delete g[kind]
    if(!Object.keys(g).length)delete goals[id]
    persistAll();popModal();draw()
   }
  }
 }
 body.querySelectorAll('[data-k]').forEach(b=>{b.onclick=()=>{kind=b.dataset.k;draw()}})
 body.querySelector('select').onchange=e=>{progressRange=e.target.value;draw()}
 draw()
 const list=body.querySelector('.pg-list')
 if(!all.length)list.innerHTML='<p class="sheet-text">No sets logged yet. Tick a set in a workout, or tap Add Log.</p>'
 const SHOW=40
 const more=(n)=>{
  all.slice().reverse().slice(n,n+SHOW).forEach(d=>{
   const b=document.createElement('button')
   b.type='button';b.className='pg-day'
   b.setAttribute('aria-label','Open the workout of '+fmt(d.date,{day:'numeric',month:'short',year:'numeric'}))
   b.innerHTML='<strong>'+fmt(d.date,{day:'numeric',month:'short',year:'numeric'})+'</strong><span>'+d.sets.map(s=>'<span>'+escapeText(setText(name,s))+'</span>').join('')+(d.note?'<small>'+escapeText(d.note)+'</small>':'')+'</span>'
   b.onclick=()=>{closeAllModals();openDay(d.k)}
   list.append(b)
  })
  if(all.length>n+SHOW){
   const b=document.createElement('button')
   b.type='button';b.className='soft-btn';b.style.cssText='width:100%;margin-top:12px';b.textContent='Show more'
   b.onclick=()=>{b.remove();more(n+SHOW)}
   list.append(b)
  }
 }
 more(0)
 body.querySelector('.pg-add').onclick=()=>openAddLog(name,()=>{body._changed();redraw()})
}

function niceStep(range){
 const raw=range/4,p=10**Math.floor(Math.log10(raw)),n=raw/p
 return (n<=1?1:n<=2?2:n<=5?5:10)*p
}
function drawChart(el,pts,goal,suffix,from){
 if(!pts.length){el.innerHTML='<div class="pg-none">Nothing logged in this period</div>';return}
 const W=Math.max(280,el.clientWidth||360),H=230,L=44,R=14,T=16,B=30
 const top=Math.max(...pts.map(p=>p.v),goal||0)||1,step=Math.max(niceStep(top*1.05),suffix==='kg'?.5:1),max=Math.ceil(top*1.02/step)*step
 const day1=864e5,t1=Math.max(Date.now(),pts[pts.length-1].t),t0=Math.min(from||pts[0].t,t1-7*day1)
 // Start near the first point, so a new exercise isn't squeezed against the edge.
 const start=Math.max(t0,Math.min(pts[0].t-3*day1,t1-14*day1))
 const x=t=>L+(W-L-R)*(t-start)/(t1-start),y=v=>H-B-(H-T-B)*v/max
 let s=''
 for(let v=0;v<=max+step/2;v+=step)s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" class="grid"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+oneDp(v)+'</text>'
 const n=4,far=t1-start>330*day1
 for(let i=0;i<n;i++){const t=start+(t1-start)*i/(n-1);s+='<text x="'+x(t)+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===n-1?'end':'middle')+'">'+escapeText(fmt(new Date(t),far?{month:'short',year:'2-digit'}:{day:'numeric',month:'short'}))+'</text>'}
 if(goal)s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(goal)+'" y2="'+y(goal)+'" class="goal"/><text x="'+(W-R)+'" y="'+(y(goal)+(goal>max*.93?14:-6))+'" text-anchor="end" class="goal-t">Goal</text>'
 s+='<polyline class="line" points="'+pts.map(p=>x(p.t)+','+y(p.v)).join(' ')+'"/>'+pts.map(p=>'<circle r="'+(pts.length>40?2.5:4.5)+'" cx="'+x(p.t)+'" cy="'+y(p.v)+'"/>').join('')+'<g class="tip"></g>'
 el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Best of each day, latest '+oneDp(pts[pts.length-1].v)+' '+suffix+'">'+s+'</svg>'
 const svg=el.firstChild,tip=svg.querySelector('.tip')
 const show=p=>{
  const label=oneDp(p.v)+' '+suffix+' · '+fmt(new Date(p.t),{day:'numeric',month:'short'}),w=label.length*6.8+16
  const cx=Math.min(W-R-w/2,Math.max(L+w/2,x(p.t))),cy=y(p.v)<T+34?y(p.v)+14:y(p.v)-36
  tip.innerHTML='<circle class="on" r="6.5" cx="'+x(p.t)+'" cy="'+y(p.v)+'"/><rect x="'+(cx-w/2)+'" y="'+cy+'" width="'+w+'" height="24" rx="8"/><text x="'+cx+'" y="'+(cy+16)+'" text-anchor="middle">'+escapeText(label)+'</text>'
 }
 svg.onclick=e=>{
  const b=svg.getBoundingClientRect(),mx=(e.clientX-b.left)*W/b.width
  show(pts.reduce((a,p)=>Math.abs(x(p.t)-mx)<Math.abs(x(a.t)-mx)?p:a))
 }
}

/* Add sets to any day, from the exercise page. */
function openAddLog(name,done){
 const weigh=canWeigh(name),unit=unitOf(name),last=exerciseHistory(name).pop()
 const box=document.createElement('div')
 box.innerHTML='<label style="margin:0 0 10px">Date<input type="date" max="'+isoDay(new Date())+'" value="'+isoDay(new Date())+'"></label><div class="al-rows"></div><button type="button" class="tr-add">+ Add set</button><p role="alert" class="al-err"></p><button type="button" class="primary">Save</button>'
 const rows=box.querySelector('.al-rows')
 const add=(s)=>{
  const n=rows.children.length+1,r=document.createElement('div')
  r.className='row al-row'
  r.innerHTML='<strong>'+n+'</strong>'+(weigh?'<label>kg<input data-f="w" inputmode="decimal" maxlength="7" value="'+(s&&s.w!=null?kg(s.w):'')+'"></label>':'')+'<label>'+UNIT_LABEL[unit]+'<input data-f="r" inputmode="numeric" maxlength="4" value="'+(s?s.r:'')+'"></label>'
  rows.append(r)
 }
 const read=r=>({r:readReps(r.querySelector('[data-f=r]').value),w:weigh?readKg(r.querySelector('[data-f=w]').value):null})
 add(last&&last.sets[0])
 box.querySelector('.tr-add').onclick=()=>{if(rows.children.length<30)add(read(rows.lastElementChild).r?read(rows.lastElementChild):null)}
 openSheet('Add a log',name,box)
 box.querySelector('.primary').onclick=()=>{
  const sets=[...rows.children].map(read).filter(s=>s.r||s.w!=null)
  const v=box.querySelector('[type=date]').value,err=box.querySelector('.al-err')
  if(!v||parseDate(v)>new Date(Date.now()+864e5/2)){err.textContent='Choose a date up to today.';return}
  if(!sets.length||sets.some(s=>!s.r)){err.textContent='Enter the '+UNIT_LABEL[unit].toLowerCase()+' for each set.';return}
  const k=key(parseDate(v)),p=plans[k]||(plans[k]={title:'Workout',items:[]})
  let item=p.items.find(x=>idKey(x.name)===idKey(name))
  if(!item){item=exercise(name,sets.length,sets[0].r);p.items.push(item)}
  sets.forEach(s=>{
   let j=item.log.findIndex(x=>!isDone(x))
   if(j<0){if(item.sets>=30)return;j=item.sets++}
   item.log[j]={...s,done:true}
  })
  persistAll();popModal();done()
 }
}

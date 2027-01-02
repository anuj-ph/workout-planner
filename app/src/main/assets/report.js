/* The Progress Report: where each exercise started, where it is now, and a chart for each workout. */

let reportTab='',reportFrom=localStorage.getItem('reportFrom')||'first'
/* What "Starting" means. Time counts back from the latest workout, so a break doesn't empty the report. */
const STARTS=[['last','The time before'],['7d','1 week before'],['1m','1 month before'],['3m','3 months before'],['6m','6 months before'],['12m','1 year before'],['first','My first log']]
function startDay(){
 if(/^\d{4}-/.test(reportFrom))return parseDate(reportFrom)
 const last=parseDate(loggedDays()[0]||key(new Date())),n=parseInt(reportFrom)
 return reportFrom.endsWith('d')?move(last,-n):reportFrom.endsWith('m')?new Date(last.getFullYear(),last.getMonth()-n,Math.min(last.getDate(),new Date(last.getFullYear(),last.getMonth()-n+1,0).getDate()),12):null
}
const startText=()=>/^\d{4}-/.test(reportFrom)?shortDay(startDay()):(STARTS.find(s=>s[0]===reportFrom)||STARTS[6])[1]
/* Keeps the logs from the starting point on: the last one on or before that day, or else the first after it. */
function fromStart(s){
 if(reportFrom==='last')return {...s,pts:s.pts.slice(-2)}
 const d=startDay();if(!d)return s
 const before=s.pts.filter(p=>p.t<=+d).length
 return {...s,pts:s.pts.slice(Math.max(0,before-1))}
}
function chooseStart(){
 const last=loggedDays()[0],box=document.createElement('div')
 const set=v=>{reportFrom=v;try{localStorage.setItem('reportFrom',v)}catch(_){}popModal();renderReport()}
 STARTS.forEach(([v,t])=>{
  const b=document.createElement('button')
  b.type='button';b.className='soft-btn rp-pick';b.setAttribute('aria-pressed',v===reportFrom?'true':'false')
  const old=reportFrom;reportFrom=v;const d=v==='last'||v==='first'?null:startDay();reportFrom=old
  b.innerHTML='<span>'+t+'</span>'+(d?'<small>'+escapeText(shortDay(d))+'</small>':'')
  b.onclick=()=>set(v);box.append(b)
 })
 box.insertAdjacentHTML('beforeend','<label class="rp-date">Or pick a date<input type="date" max="'+isoDay(new Date())+'" value="'+(/^\d{4}-/.test(reportFrom)?isoDay(startDay()):'')+'"></label>')
 const date=box.querySelector('input')
 date.onchange=()=>{if(date.value)set(key(parseDate(date.value)))}
 openSheet('Compare with',last?'Counted back from your latest workout, '+shortDay(parseDate(last))+'.':'',box)
}
/* The heaviest set of each day, or the most reps, seconds or minutes when no weight is used. Oldest first. */
function exerciseSeries(name){
 const days=exerciseHistory(name),loaded=canWeigh(name)&&days.some(d=>d.sets.some(s=>s.w!=null))
 const pts=days.map(d=>{const v=d.sets.map(s=>loaded?s.w:s.r).filter(n=>n!=null);return v.length?{t:+d.date,v:Math.max(...v)}:null}).filter(Boolean)
 return {name,unit:loaded?'kg':UNIT_SHORT[unitOf(name)],pts}
}
/* Workouts by name, newest first, each with its exercises in the order of its latest day. Stretches are left out. */
function reportGroups(){
 const groups=new Map()
 loggedDays().forEach(k=>{
  const id=plans[k].title.trim().toLowerCase()
  const g=groups.get(id)||{id,title:plans[k].title,last:parseDate(k),names:[]}
  groups.set(id,g)
  plans[k].items.forEach(x=>{
   const e=findEntry(x.name),n=e?e.name:x.name
   if(doneSets(x).length&&!(e&&e.group==='Stretches')&&!g.names.includes(n))g.names.push(n)
  })
 })
 return [...groups.values()].filter(g=>g.names.length)
}
const weightSeries=()=>({name:'Body weight',unit:'kg',body:true,pts:Object.keys(bodyWeight).map(k=>({t:+parseDate(k),v:bodyWeight[k]})).sort((a,b)=>a.t-b.t)})
const shortDay=t=>fmt(new Date(t),{day:'numeric',month:'short',...(new Date(t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})
const signed=n=>(n>0?'+':n<0?'−':'')+oneDp(Math.abs(n))
function changeText(s){
 if(s.pts.length<2)return '–'
 const a=s.pts[0].v,b=s.pts[s.pts.length-1].v
 return s.unit==='kg'&&!s.body&&a?signed(Math.round((b/a-1)*100))+'%':signed(b-a)+' '+s.unit
}

function renderReport(){
 const head='<div class="hs-head"><button type="button" aria-label="Back" onclick="go(\'home\')">'+ICONS.back+'</button><h1>Progress Report</h1></div>'
 const groups=reportGroups(),body=weightSeries()
 if(!groups.length&&!body.pts.length){
  main.innerHTML=head+'<div class="empty">'+emptyHistoryArt+'<p>Your progress shows here after your first logged workout.</p><button type="button" class="primary" onclick="day=new Date();go(\'log\')">Go to Log Workout</button><button type="button" class="soft-btn" id="rpWeigh" style="width:100%;margin-top:10px">Log body weight</button></div>'
  document.getElementById('rpWeigh').onclick=openWeighIn
  return
 }
 const open=groups.find(g=>g.id===reportTab)
 const inRange=fromStart
 main.innerHTML=head
  +'<div class="rp-tabs" role="tablist"><button type="button" role="tab" class="chip'+(open?'':' active')+'" aria-selected="'+!open+'" data-g="">All</button>'+groups.map(g=>'<button type="button" role="tab" class="chip'+(g===open?' active':'')+'" aria-selected="'+(g===open)+'" data-g="'+escapeText(g.id)+'">'+escapeText(g.title)+'</button>').join('')+'</div>'
  +'<div class="rp-top"><h2>'+(open?escapeText(open.title):'Current progress')+'</h2><button type="button" id="rpFrom" class="rp-from" aria-label="Compare with: '+escapeText(startText())+'"><small>Compare with</small><span>'+escapeText(startText())+' <b aria-hidden="true">▾</b></span></button></div>'
  +'<div id="rpBody"></div>'
 main.querySelectorAll('[data-g]').forEach(b=>{b.onclick=()=>{const x=b.parentElement.scrollLeft;reportTab=b.dataset.g;scrollTo(0,0);renderReport();main.querySelector('.rp-tabs').scrollLeft=x}})
 document.getElementById('rpFrom').onclick=chooseStart
 const box=document.getElementById('rpBody')
 if(open){
  const all=open.names.map(exerciseSeries),units=[...new Set(all.map(s=>s.unit))].sort((a,b)=>(b==='kg')-(a==='kg'))
  const seen=all.map(inRange).filter(s=>s.pts.length)
  box.insertAdjacentHTML('beforeend','<p class="rp-say">'+escapeText(reportSummary(seen))+'</p>')
  // Four lines to a chart at most. An exercise keeps its chart and colour whatever the period.
  units.forEach(u=>{
   const mine=all.filter(s=>s.unit===u)
   for(let i=0;i<mine.length;i+=4){
    const lines=mine.slice(i,i+4).map((s,c)=>({...inRange(s),c})).filter(s=>s.pts.length)
    if(!lines.length)continue
    const card=document.createElement('section')
    card.className='rp-card'
    card.innerHTML='<h3>'+({kg:'Heaviest set each day, kg',reps:'Most reps in a set',sec:'Longest hold, seconds',min:'Longest time, minutes'})[u]+'</h3>'
    box.append(card);drawLines(card,lines,u)
   }
  })
  box.append(progressTable(seen))
 }else{
  const taken=new Set(),rows=[]
  groups.forEach(g=>g.names.forEach(n=>{if(!taken.has(n)){taken.add(n);const s=inRange(exerciseSeries(n));if(s.pts.length)rows.push(s)}}))
  const w=inRange(body)
  box.append(progressTable([...(w.pts.length||!body.pts.length?[w]:[]),...rows]))
  const notes=groups.slice(0,4).map(g=>'Latest '+g.title+': '+shortDay(g.last)+'.')
  if(w.pts.length)notes.push('Body weight: '+shortDay(w.pts[w.pts.length-1].t)+'.')
  box.insertAdjacentHTML('beforeend','<p class="rp-note">'+escapeText(notes.join(' '))+'</p><button type="button" class="soft-btn" id="rpWeigh" style="width:100%">Log body weight</button>')
  box.querySelector('#rpWeigh').onclick=openWeighIn
  if(w.pts.length>1){
   const card=document.createElement('section')
   card.className='rp-card';card.innerHTML='<h3>Body weight, kg</h3>'
   box.append(card);drawLines(card,[{...w,c:0}],'kg')
  }
 }
}

/* Only what the logs say: how many went up, the biggest gain, and anything under its best last time. */
function reportSummary(list){
 const two=list.filter(s=>s.pts.length>1),first=Math.min(...list.map(s=>s.pts[0].t))
 if(!two.length)return list.some(s=>exerciseSeries(s.name).pts.length>1)?'Nothing newer than that starting point. Choose an earlier one.':'One session so far. Log it again to see what changes.'
 const gain=s=>s.pts[s.pts.length-1].v-s.pts[0].v
 const up=two.filter(s=>gain(s)>0).length,down=two.filter(s=>gain(s)<0).length,same=two.length-up-down
 let text=(reportFrom==='last'?'Compared with the time before: ':'Since '+shortDay(startDay()||first)+': ')+[up&&plural(up,'exercise')+' up',same&&same+' the same',down&&down+' down'].filter(Boolean).join(', ')+'.'
 const kgs=two.filter(s=>s.unit==='kg'&&s.pts[0].v&&gain(s)>0).sort((a,b)=>gain(b)/b.pts[0].v-gain(a)/a.pts[0].v)[0]
 if(kgs)text+=' Biggest gain: '+kgs.name+', '+kg(kgs.pts[0].v)+' to '+kg(kgs.pts[kgs.pts.length-1].v)+' kg.'
 const under=two.map(s=>({s,last:s.pts[s.pts.length-1],best:Math.max(...s.pts.map(p=>p.v))})).filter(x=>x.last.v<x.best&&x.s.unit==='kg')
 if(under.length)text+=' Below your best last time: '+under.slice(0,3).map(x=>x.s.name+' ('+kg(x.last.v)+' of '+kg(x.best)+' kg)').join(', ')+(under.length>3?' and '+(under.length-3)+' more':'')+'.'
 return text
}

function progressTable(list){
 const t=document.createElement('table')
 t.className='rp-table'
 const val=(s,p)=>p?oneDp(p.v)+' '+s.unit:'–'
 t.innerHTML='<thead><tr><th scope="col">Exercise</th><th scope="col"><button type="button" class="rp-start" aria-label="Starting point: '+escapeText(startText())+'. Change">Starting <b aria-hidden="true">▾</b></button></th><th scope="col">Latest</th><th scope="col">Change</th></tr></thead><tbody>'
  +list.map((s,i)=>'<tr data-i="'+i+'"><th scope="row"><button type="button">'+escapeText(s.name)+'</button></th><td>'+val(s,s.pts[0])+(s.pts.length?'<small>'+escapeText(fmt(new Date(s.pts[0].t),{day:'numeric',month:'short'}))+'</small>':'')+'</td><td>'+val(s,s.pts[s.pts.length-1])+'</td><td>'+changeText(s)+'</td></tr>').join('')+'</tbody>'
 t.querySelector('.rp-start').onclick=chooseStart
 t.querySelectorAll('[data-i]').forEach(r=>{const s=list[r.dataset.i];r.onclick=()=>s.body?openWeighIn():openExercise(s.name,{tab:'progress'})})
 return t
}

/* A smooth line that never rises above or dips below the days it joins. */
function smoothPath(p){
 if(p.length<2)return ''
 const n=p.length,dx=[],m=[],g=[]
 for(let i=0;i<n-1;i++){dx[i]=p[i+1][0]-p[i][0];m[i]=(p[i+1][1]-p[i][1])/dx[i]}
 for(let i=0;i<n;i++)g[i]=i===0?m[0]:i===n-1?m[n-2]:m[i-1]*m[i]<=0?0:3*(dx[i-1]+dx[i])/((2*dx[i]+dx[i-1])/m[i-1]+(dx[i]+2*dx[i-1])/m[i])
 let d='M'+p[0]
 for(let i=0;i<n-1;i++){const h=dx[i]/3;d+='C'+[p[i][0]+h,p[i][1]+g[i]*h,p[i+1][0]-h,p[i+1][1]-g[i+1]*h,p[i+1][0],p[i+1][1]].map(v=>v.toFixed(1))}
 return d
}
let chartNo=0
function drawLines(el,lines,unit){
 const key=document.createElement('div'),plot=document.createElement('div')
 key.className='rp-key';plot.className='rp-plot'
 key.innerHTML=lines.map(s=>'<div class="s'+s.c+'"><span>'+escapeText(s.name)+'</span><strong></strong></div>').join('')
 el.append(key,plot)
 const W=Math.max(280,plot.clientWidth||340),H=250,L=34,R=12,T=30,B=28,id='rp'+(++chartNo)
 const days=[...new Set(lines.flatMap(s=>s.pts.map(p=>p.t)))].sort((a,b)=>a-b),t0=days[0],t1=days[days.length-1]
 const vals=lines.flatMap(s=>s.pts.map(p=>p.v)),body=lines[0].body
 // Lifts are read from zero. Body weight moves by a few kilos, so its scale starts just below it.
 const low=body?Math.min(...vals):0,step=niceStep(Math.max((Math.max(...vals)-low)*1.05,body?2:1)),min=body?Math.max(0,Math.floor(low/step-.5)*step):0
 const max=Math.max(min+step,Math.ceil(Math.max(...vals)*1.001/step)*step)
 const x=t=>t1===t0?(L+W-R)/2:L+5+(W-L-R-10)*(t-t0)/(t1-t0),y=v=>H-B-(H-T-B)*(v-min)/(max-min)
 let s='<defs><clipPath id="'+id+'"><rect x="0" y="0" width="'+W+'" height="'+H+'"/></clipPath></defs>'
 for(let v=min;v<=max+step/2;v+=step)s+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="'+(L-7)+'" y="'+(y(v)+4)+'" text-anchor="end">'+oneDp(v)+'</text>'
 s+='<text x="'+(t1===t0?x(t0):L)+'" y="'+(H-7)+'" text-anchor="'+(t1===t0?'middle':'start')+'">'+escapeText(shortDay(t0))+'</text>'+(t1===t0?'':'<text x="'+(W-R)+'" y="'+(H-7)+'" text-anchor="end">'+escapeText(shortDay(t1))+'</text>')
 const paths=lines.map(l=>'<path class="s'+l.c+'" d="'+smoothPath(l.pts.map(p=>[x(p.t),y(p.v)]))+'"/>').join('')
 s+='<g class="faint">'+paths+'</g><g clip-path="url(#'+id+')">'+paths+'</g><g class="at"></g>'
 plot.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="slider" tabindex="0" aria-label="Day" aria-valuemin="1" aria-valuemax="'+days.length+'">'+s+'</svg>'
 const svg=plot.firstChild,at=svg.querySelector('.at'),clip=svg.querySelector('clipPath rect'),nums=key.querySelectorAll('strong')
 let now=-1
 const show=i=>{
  if(i===now)return
  now=i
  const t=days[i],cx=x(t),label=shortDay(t),half=label.length*3.7
  clip.setAttribute('width',cx)
  at.innerHTML='<line x1="'+cx+'" x2="'+cx+'" y1="'+T+'" y2="'+(H-B)+'"/><text x="'+Math.min(W-2-half,Math.max(half+2,cx))+'" y="'+(T-11)+'" text-anchor="middle">'+escapeText(label)+'</text>'
   +lines.map(l=>{const p=l.pts.find(p=>p.t===t);return p?'<circle class="s'+l.c+'" r="5.5" cx="'+cx+'" cy="'+y(p.v)+'"/>':''}).join('')
  // An exercise not done that day keeps its last number, greyed.
  lines.forEach((l,j)=>{const p=l.pts.filter(p=>p.t<=t).pop();nums[j].textContent=p?oneDp(p.v):'–';nums[j].classList.toggle('old',!p||p.t!==t)})
  svg.setAttribute('aria-valuenow',i+1);svg.setAttribute('aria-valuetext',label+': '+lines.map((l,j)=>l.name+' '+nums[j].textContent+' '+unit).join(', '))
 }
 const near=e=>{const b=svg.getBoundingClientRect(),mx=(e.clientX-b.left)*W/b.width;show(days.reduce((a,t,i)=>Math.abs(x(t)-mx)<Math.abs(x(days[a])-mx)?i:a,0))}
 svg.onpointerdown=near
 svg.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)near(e)}
 svg.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();show(Math.min(days.length-1,Math.max(0,now+d)))}}
 show(days.length-1)
}

/* One body weight for each day; saving again on the same day replaces it. */
function openWeighIn(){
 const box=document.createElement('div'),today=isoDay(new Date()),had=weightSeries().pts.pop()
 box.innerHTML='<div class="row"><label style="margin:0;flex:1">Date<input type="date" max="'+today+'" value="'+today+'"></label><label style="margin:0;flex:1">Weight (kg)<input data-w inputmode="decimal" maxlength="6" placeholder="'+(had?kg(had.v):'')+'"></label></div><p role="alert" class="al-err"></p><button type="button" class="primary">Save</button>'
 const date=box.querySelector('[type=date]'),w=box.querySelector('[data-w]'),err=box.querySelector('.al-err'),del=document.createElement('button')
 del.type='button';del.className='danger-btn';del.style.cssText='width:100%;margin-top:10px';del.textContent='Delete this day’s weight'
 box.append(del)
 const day1=()=>date.value?key(parseDate(date.value)):''
 const fill=()=>{const v=bodyWeight[day1()];w.value=v==null?'':kg(v);del.hidden=v==null}
 date.onchange=fill;fill()
 openSheet('Body weight','',box)
 const done=()=>{persistAll();popModal();if(screen==='report')renderReport()}
 del.onclick=()=>{delete bodyWeight[day1()];done()}
 box.querySelector('.primary').onclick=()=>{
  const v=readNum(w.value,500,true)
  if(!date.value||parseDate(date.value)>new Date(Date.now()+864e5/2)){err.textContent='Choose a date up to today.';return}
  if(!v||v<20){err.textContent='Enter a weight from 20 to 500 kg.';return}
  bodyWeight[day1()]=v;done()
 }
}

/* ---------- Personal bests: the best set ever of each exercise, the newest best first ---------- */
function personalBests(){
 const names=new Set()
 loggedDays().forEach(k=>plans[k].items.forEach(x=>{const e=findEntry(x.name);if(doneSets(x).length&&!(e&&e.group==='Stretches'))names.add(e?e.name:x.name)}))
 return [...names].map(name=>{
  const days=exerciseHistory(name),best=bestSet(days.flatMap(d=>d.sets))
  return {name,best,date:days.find(d=>d.sets.some(s=>s.r===best.r&&(s.w||0)===(best.w||0))).date}
 }).sort((a,b)=>b.date-a.date)
}
function bestRow(b,dated){
 const u=unitOf(b.name),el=document.createElement('button')
 el.type='button';el.className='pb-row'
 el.innerHTML='<span class="wp-thumb">'+exThumb(b.name)+'</span><span class="pb-name"><strong>'+escapeText(b.name)+'</strong>'+(dated?'<small>'+escapeText(shortDay(b.date))+'</small>':'')+'</span>'
  +'<span class="pb-val"><strong>'+b.best.r+(b.best.w!=null?' x '+kg(b.best.w)+' <i>kg</i>':' <i>'+UNIT_SHORT[u]+'</i>')+'</strong><small>'+(b.best.w!=null?'Weight':u==='reps'?'Reps':'Time')+'</small></span>'
 el.onclick=()=>openExercise(b.name,{tab:'progress'})
 return el
}
function addHomeBests(){
 const all=personalBests(),box=document.getElementById('homeBests')
 if(!all.length)return
 box.innerHTML='<div class="pb-head"><h2>Personal Bests</h2>'+(all.length>3?'<button type="button" onclick="go(\'bests\')">See All</button>':'')+'</div>'
 all.slice(0,3).forEach(b=>box.append(bestRow(b)))
}
function renderBests(){
 main.innerHTML='<div class="hs-head"><button type="button" aria-label="Back" onclick="go(\'home\')">'+ICONS.back+'</button><h1>Personal Bests</h1></div><div style="height:14px"></div>'
 personalBests().forEach(b=>main.append(bestRow(b,true)))
}

// Calendar days in the learner's local time zone, independent of DST.
function dayNumber(date=new Date()){
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
}
const dailyLevel=()=>state.dailyLevel||state.target||4
const dailyKey=(day,n)=>day+'-'+n
function streak(day){
 const days=state.days||{}
 let end=days[day]?day:day-1,count=0
 while(days[end--])count++
 return count
}
function dailyBanner(){
 const score=state.best?.[dailyKey(dayNumber(),dailyLevel())]
 return btn('<span>Daily mini lesson<em>N'+dailyLevel()+' · '+(score==null?'5 questions · About 5 minutes':'Completed · '+score+'/5')+'</em></span><i>→</i>','daily()','row dailyBanner')
}
function dailySet(day,n){
 const [words,kanji,grammar]=library[n]
 const g=grammar[day%grammar.length],k=kanji[day%kanji.length]
 const v=[words[day*2%words.length],words[(day*2+1)%words.length]]
 const ex=g[3][Math.floor(day/grammar.length)%g[3].length]
 let seed=day*97+n
 function draw(bank,term,answer,type,detail){
  const choices=[answer]
  const startIndex=(seed++*197)%bank.length
  for(let i=0;i<bank.length&&choices.length<4;i++){
   const other=bank[(startIndex+i)%bank.length]
   const alt=type===3?other[3][0][1]:other[1]
   if(other[0]===term||!alt||choices.some(a=>a.toLowerCase().split(/[,;] */).some(x=>alt.toLowerCase().split(/[,;] */).includes(x))))continue
   choices.push(alt)
  }
  return [term,choices,n,names[type],detail]
 }
 const questions=[...v.map(w=>draw(words,w[0],w[1],0,w[3].length?example(w[3][0]):'')),
 draw(kanji,k[0],k[1],1,'Readings · '+k[2]),draw(grammar,g[0],g[1],2,g[5]),
 draw(grammar,ex[0],ex[1],3,g[0]+' · '+g[1])]
 return {g,k,v,ex,questions}
}
let activeDay
function daily(n=dailyLevel()){
 const now=new Date(),day=dayNumber(now),key=dailyKey(day,n)
 const {g,k,v,ex}=dailySet(day,n)
 const best=state.best?.[key],draft=state.dailyDraft?.[key]
 const date=now.toLocaleDateString('en',{weekday:'long',month:'long',day:'numeric'})
 show(`<div class="line daytop"><span>${date}</span><select aria-label="Daily level" onchange="state.dailyLevel=+this.value;save();daily()">${levels.map(l=>'<option value="'+l+'" '+(n===l?'selected':'')+'>N'+l+'</option>').join('')}</select></div>
 <h1>Daily mini lesson</h1><p class="sub">${streak(day)?streak(day)+"-day streak · ":""}${best==null?'About 5 minutes':'Best today · '+best+'/5'}</p>
 <div class="box lessonFocus"><small>Grammar · N${n}</small><h2 lang="ja">${g[0]}</h2><p>${g[1]}</p><div>${g[5]}</div>
 <div class="sample"><div lang="ja">${ex[0]}</div><details><summary>Check translation</summary>${ex[1]}</details></div></div>
 <h3>Two words & a kanji</h3>
 ${[...v,k].map(a=>'<div class="dayWord"><div class="jp" lang="ja">'+a[0]+'</div><div>'+a[1]+'</div>'+(a===k?'<em>Readings · '+a[2]+'</em>':a[3].length?'<details><summary>Example</summary>'+example(a[3][0])+'</details>':'')+'</div>').join('')}
 <p>Read the sentence aloud, then look away and recall the two words and the kanji.</p>
 ${btn(draft?'Resume quiz · '+(draft.pos+1)+'/5':best==null?'Take today’s quiz →':'Retake quiz →','startDaily('+day+','+n+')')}
 <em>New lesson at local midnight. Progress stays on this device.</em>${credit}`,6)
}
function startDaily(day,n){
 if(day!==dayNumber())return daily()
 const key=dailyKey(day,n)
 activeDay={key,day,n}
 queue=dailySet(day,n).questions
 const draft=state.dailyDraft?.[key]
 pos=draft?.pos||0
 miss=(draft?.errors||[]).map(i=>queue[i])
 mode=5;ask()
}
function dailySave(){
 const {day,key}=activeDay
 state.dailyDraft??={}
 for(const id of Object.keys(state.dailyDraft))if(!id.startsWith(day+'-'))delete state.dailyDraft[id]
 if(pos<queue.length)state.dailyDraft[key]={pos,errors:miss.map(x=>queue.indexOf(x))}
 else{
  delete state.dailyDraft[key]
  state.days??={};state.days[day]=true
  state.best??={};state.best[key]=Math.max(state.best[key]||0,queue.length-miss.length)
 }
 save()
}
function dailyResults(){
 const {day,n,key}=activeDay
 show('<small>N'+n+' · Daily quiz complete</small><h1>'+ (5-miss.length)+' / 5</h1><p>Best · '+state.best[key]+'/5　 '+streak(day)+'-day streak</p>'+
 btn('Daily lesson','daily()')+' '+btn('Review','review()','secondary')+
 (miss.length?'<p>Revisit these answers</p>':'<p>You got all five right.</p>')+
 miss.map(([q,a,,,detail])=>'<div class="box"><div class="jp">'+q+'</div><p>'+a[0]+'</p>'+detail+'</div>').join(''),6)
}
function toggleMenu(){
 const button=nav.querySelector('.menu')
 const open=nav.classList.toggle('expanded')
 button.setAttribute('aria-expanded',open)
 button.textContent=open?'Close ×':'Menu ☰'
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('expanded')){toggleMenu();nav.querySelector('.menu').focus()}
})

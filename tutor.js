// Each chapter is a tutoring session. Only lesson keys and evidence are saved.
const tutorStore=state.tutoring??={}
let tutor
// Short contrasts for the original conversation lessons. Each isolates one decision.
const tutorProbes=[
 ['If you remove か from 学生[がくせい]ですか, what changes?','It becomes a statement.','It becomes negative.'],
 ['In 駅[えき]で待[ま]ちます, what role does the station play?','Where waiting happens','A destination'],
 ['In 食[た]べませんでした, which part signals past time?','でした','ません'],
 ['Which adjective needs a connector before 町[まち]?','静[しず]か','広[ひろ]い'],
 ['Is 飲[の]む in the same ending group as 読[よ]む or 書[か]く?','読[よ]む','書[か]く'],
 ['In AてからB, which comes first?','A','B'],
 ['Does living in a city describe a continuing state or a single move?','A continuing state','A single move'],
 ['Someone points to a crossed-out camera. Are they granting permission or forbidding an action?','Forbidding an action','Granting permission'],
 ['Which is the negative stem in 買[か]わない?','買[か]わ','買[か]い'],
 ['Does 静[しず]か behave like a noun or an い adjective before と?','A noun','An い adjective'],
 ['What changes when you contrast 読[よ]んで and 読[よ]んだ?','The final sound','The verb stem'],
 ['In an intention to stay home, is the planned action “go” or “not go”?','Not go','Go'],
 ['Is the ability to swim the same as a plan to swim?','No, ability is about what is possible.','Yes, both express a plan.'],
 ['In AからB, where would you look for the reason?','A','B'],
 ['In 昨日[きのう]買[か]った本[ほん], what does the first part describe?','The book','The buyer'],
 ['Does a condition guarantee its own outcome if the condition is never met?','No','Yes'],
 ['Who benefits in 友達[ともだち]が手伝[てつだ]ってくれた?','The speaker or their group','The friend who helped'],
 ['Does learning to write mean a change of ability or a single finished task?','A change of ability','A single finished task'],
 ['In 先生[せんせい]に呼[よ]ばれた, is the teacher the caller or the person called?','The caller','The person called'],
 ['If a teacher makes a student read, who performs the reading?','The student','The teacher'],
 ['When asking about a guest, whose action deserves respect?','The guest’s','My own'],
 ['When introducing yourself, whose action do you describe humbly?','My own','The listener’s'],
 ['Could someone who understands some of a talk say they did not understand all of it?','Yes','No'],
 ['Does “by Friday” name a deadline or the duration of an activity?','A deadline','A duration']
]
function tutorContent(e){
 const i=e.i
 if(!e.n){
  const {steps,check,quiz}=course[i]
  const [q,a,b,c,why]=quiz
  const custom={
   6:['I live in Tokyo. 東京[とうきょう]に住[す]んで＿。','います'],
   22:['I don’t understand everything. 全部[ぜんぶ]わかる＿。','わけではない']
  }
  return {probe:tutorProbes[i],examples:steps.map(s=>s.slice(1)),rule:check[3],why,
   check:[check[0],check[1],check[2]],apply:[q,a,b,c],write:custom[i]||[q,a]}
 }
 if(e.n===5){
  const [,ids,rule,text,en,wrong,q,a,b,why]=n5Content[i]
  const gap=en+'<br>'+text.replace(/\{.*?\}/,'＿＿')
  const target=text.match(/\{(.+?)\}/)[1]
  return {examples:[[text.replace(/[{}]/g,''),en]],rule,why,
   check:[gap,target,wrong],apply:[q,a,b],write:[gap,target]}
 }
 const g=library[e.n][2][i],p=recallPhrase(g)
 const forms=g[0].split(' / ').map(f=>f.replace(/（[^）]*）/g,'').replace(/[〜～…]/g,'').trim())
 const examples=g[3]
 return {examples,rule:g[0]+' · '+g[1],why:usage[e.n][i],
  check:[examples[0][0],examples[0][1],examples[1][1]],
  apply:[examples.at(-1)[0],examples.at(-1)[1],examples[0][1]],
  write:p?[p.en+'<br>'+p.gap,p.original]:['Recall a Japanese pattern for “'+g[1]+'”. Use its dictionary form without placeholders.',...forms]}
}
function tutorKey(text){
 return plain(ruby(text)).normalize('NFKC').replace(/[\s。？！?!〜～…]/g,'').toLowerCase()
}
function tutorAccept(text,answers){
 const input=tutorKey(text)
 return !!input&&answers.some(a=>[ruby(a),ruby(a).replace(/<ruby[^>]*>.*?<rt>(.*?)<\/rt><\/ruby>/g,'$1')].some(s=>tutorKey(s)===input))
}
function tutorCard(j,kind){
 const {cards}=tutor,c=cards[j]
 const [jp,en]=c.examples.at(-1)
 const other=cards.slice(j+1).concat(cards.slice(0,j)).find(x=>
  tutorKey(x.examples[0][0])!==tutorKey(jp)&&tutorKey(x.examples[0][1])!==tutorKey(en))
 if(kind==='probe'){
  const [q,...answers]=c.probe||c.check
  return {label:'Look closer',q,answers,why:c.rule}
 }
 if(kind==='write')return {label:'Write from memory',q:c.write[0],answers:c.write.slice(1),why:c.why}
 if(kind==='reason')return {label:'Defend your choice',q:c.examples[0][0]+'<br>Which explanation fits this example?',answers:[c.rule,other.rule],why:c.rule}
 if(kind==='pair'){
  const [jp2,en2]=other.examples[0]
  return {label:'Connect two ideas',q:jp+'<br>'+jp2+'<br>Which pair gives both meanings in order?',answers:[en+'<br>'+en2,en2+'<br>'+en],why:c.rule+'<br>'+other.rule}
 }
 if(kind==='reverse')return {label:'Test a prediction',q:en+'<br>Which Japanese example expresses this?',answers:[jp,other.examples[0][0]],why:c.why}
 const [q,...answers]=c[kind]
 return {label:kind==='check'?'What do you notice?':'Apply the idea',q,answers,why:kind==='check'?c.rule:c.why}
}
function tutorBanner(){
 const e=trail.find(e=>e.key===state.lastTutor)||resumeEntry()
 return btn('<span>'+(state.lastTutor?'Resume tutor':'Socratic tutor')+'<em>'+chapterOf(e).title+'</em></span><i>→</i>','tutorStart('+e.id+')','row')
}
function tutorStart(id){
 const entry=trail[id],ch=chapterOf(entry),items=ch.items,key=items[0].key
 const s=tutorStore[key]??={skills:items.map(()=>({level:0,miss:0,due:0})),turn:0,diag:[],focus:items.indexOf(entry)}
 tutor={ch,entry,items,key,s,cards:items.map(tutorContent)}
 state.lastTutor=entry.key
 if(s.task)return tutorRender()
 if(s.diag.length)return tutorMap()
 tutorPage('<small>Socratic tutor</small><h1>'+ch.title+'</h1><p>Start with '+Math.min(5,items.length)+' questions, one at a time. I’ll use your answers to suggest where to begin. Explanations come after the last question.</p>'+
 btn('Begin →','tutorDiagnostic()')+tutorTransfer())
}
function tutorPage(html){
 const {entry}=tutor
 show(`<section class="deck tutor"><div class="deckTop">${btn('← Chapter','topicHome('+entry.topic+','+entry.chapter+')','')}
 ${btn('Lesson slides',openAction(entry),'')}</div>${html}</section>`)
 n5Route('tutor-'+entry.key)
 save()
}
function tutorDiagnostic(){
 const {s,items}=tutor,k=s.diag.length,n=Math.min(items.length,5)
 if(k===n){
  s.focus=s.diag.find(x=>!x.ok)?.j??s.focus
  return tutorMap()
 }
 const j=Math.round(k*(items.length-1)/(n-1))
 tutorAsk(j,k===n-1?'write':k===n-2?'apply':'check','diagnostic')
}
function tutorAsk(j,kind,mode='study',retry=0){
 const {s}=tutor
 s.task={j,kind,mode,retry,order:mix(tutorCard(j,kind).answers.map((_,i)=>i))}
 tutorRender()
}
function tutorRender(){
 const {s,items}=tutor,t=s.task,c=tutorCard(t.j,t.kind)
 const diagnostic=t.mode==='diagnostic',final=t.mode==='final'
 const heading=diagnostic?'Starting check · '+(s.diag.length+1)+' / '+Math.min(items.length,5):
 final?'Mixed challenge · '+(items.length+2-s.final.length)+' / '+(items.length+1):c.label
 const writing=t.kind==='write'
 const controls=writing?`<form class="writing" onsubmit="event.preventDefault();tutorAnswer(tutorAccept(this.elements.response.value,tutorCard(tutor.s.task.j,'write').answers))">
 <label>Japanese or kana reading<input name="response" lang="ja" required autocomplete="off" spellcheck="false"></label><button class="primary">Check answer</button></form>`:
 t.order.map(i=>btn(c.answers[i],'tutorAnswer('+(i===0)+')','answer')).join('')
 tutorPage(`<article><small>${heading}</small>
 ${t.retry?'<em>Try a smaller step.</em>':''}<div class="tutorQuestion">${c.q}</div>
 ${controls}</article><div class="tutorTools">
 ${btn(diagnostic||final?'Unsure':'Just tell me','tutorAnswer(false,true)','')}
 ${diagnostic||final?'':btn('Easier',"tutorAdjust(false)",'')+btn('Harder',"tutorAdjust(true)",'')}
 ${btn('Show progress','tutorMap()','')}</div>`)
}
function tutorAdjust(hard){
 const t=tutor.s.task
 if(t.mode==='review'){
  delete tutor.s.skills[t.j].pending
  tutor.s.skills[t.j].due=dayNumber()+1
 }
 tutorAsk(t.j,hard?'write':'reverse',t.mode==='review'?'retest':t.mode,t.retry)
}
function tutorAnswer(ok,reveal=false){
 const {s,items}=tutor,t=s.task,j=t.j,skill=s.skills[j],card=tutorCard(j,t.kind)
 delete s.task
 if(t.mode==='diagnostic'){
  s.diag.push({j,ok})
  if(!ok)skill.miss++
  else{
   skill.pending=t.kind
   skill.last=s.turn
  }
  s.turn++
  return tutorDiagnostic()
 }
 if(t.mode==='final'){
  s.final.shift()
  if(!ok){
   skill.miss++
   s.passed=false
   skill.level=3
   skill.pending=false
   s.focus=j
   delete s.final
   return tutorMap('Revisit the highlighted skill before another mixed challenge.')
  }
  return tutorFinal()
 }
 s.turn++
 if(!ok){
  skill.miss++
  delete skill.pending
  if(t.mode==='review'){
   skill.due=dayNumber()+1
   skill.level=Math.max(0,skill.level-1)
   s.focus=j
   s.passed=false
   return tutorMap('This recall needs another look. Your lesson completion is unchanged.')
  }
  if(!reveal&&!t.retry){
   // Put the claim in context before explaining it.
   s.missed=t.kind
   return tutorAsk(j,t.kind==='check'?'reason':'probe','study',1)
  }
  skill.wait=s.turn+2
  const missed=t.retry&&s.missed?tutorCard(j,s.missed):card
  s.retest={j,kind:missed.label==='Apply the idea'?'reason':'apply'}
  return tutorPage('<article><small>Work through it</small><div class="tutorQuestion">'+missed.q+'</div><b>'+missed.answers[0]+'</b><p>'+missed.why+'</p></article>'+btn('Try another angle →','tutorRetest()'))
 }
 if(t.retry){
  s.retest={j,kind:s.missed==='apply'?'reason':'apply'}
  return tutorRetest()
 }
 if(t.mode==='retest'){
  skill.wait=s.turn+1
  return tutorMap('That fits. Try it again later without help.')
 }
 if(t.mode==='review'){
  skill.due=dayNumber()+3
  skill.last=s.turn
  return tutorMap('Recall confirmed.')
 }
 const recall=t.kind==='write'
 // Recalling an answer immediately after seeing it cannot certify independence.
 if(recall&&(skill.last===s.turn-1||s.turn<=(skill.wait||0))){
  skill.last=s.turn
  s.focus=tutorWeakest()
  return tutorMap('Correct. Try another skill before recalling this one again.')
 }
 if(skill.pending&&skill.pending!==t.kind&&(recall||skill.pending==='write')&&s.turn>(skill.wait||0)){
  skill.level=Math.min(4,skill.level+1)
  delete skill.pending
  skill.due=dayNumber()+1
  skill.last=s.turn
  s.focus=tutorWeakest()
  return tutorMap('Two independent checks passed, including written recall.')
 }
 skill.pending=t.kind
 skill.last=s.turn
 s.focus=tutorWeakest()
 tutorMap(recall?'Written recall recorded. Confirm it in context.':'Correct. We’ll return to this skill for written recall.')
}
function tutorRetest(){
 const {s}=tutor,{j,kind}=s.retest
 delete s.retest
 tutorAsk(j,kind,'retest')
}
function tutorWeakest(){
 const {s}=tutor
 return s.skills.map((x,j)=>({j,score:x.level*10+(x.last===s.turn?50:0)+(x.pending?1:0)-(s.diag.some(d=>d.j===j&&!d.ok)?2:0)}))
 .sort((a,b)=>a.score-b.score)[0].j
}
function tutorNext(j){
 const {s}=tutor
 if(s.task)return tutorRender()
 if(s.retest)return tutorRetest()
 if(s.final)return tutorFinal()
 const due=s.skills.findIndex((x,k)=>x.level&&x.due<=dayNumber()&&k!==j)
 if(due>=0)return tutorAsk(due,'write','review')
 s.focus=j
 const x=s.skills[j]
 if(x.level&&x.due<=dayNumber())return tutorAsk(j,'write','review')
 const kind=x.pending&&x.pending!=='write'?'write':['apply','reason','reverse','check','reason'][x.level]
 tutorAsk(j,kind)
}
function tutorFinal(){
 const {s,items}=tutor
 s.final??=[...mix(items.map((_,j)=>[j,j%2?'write':'apply'])),[s.focus,'pair']]
 if(!s.final.length){
  delete s.final
  s.passed=true
  return tutorMap()
 }
 tutorAsk(...s.final[0],'final')
}
function tutorMap(message=''){
 const {s,items,ch}=tutor
 const diagnostic=s.diag.length<Math.min(5,items.length)
 const ready=s.skills.every(x=>x.level>=4)
 const weak=s.skills.map((x,j)=>[j,x.miss]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,2)
 const total=s.skills.reduce((a,x)=>a+x.level,0)
 const current=s.task?.j??s.focus
 const action=s.task||s.final||s.retest?'Resume question':ready?'Mixed challenge':'Practice recommended skill'
 const baseline=s.diag.filter(d=>d.ok).length+' of '+s.diag.length+' starting checks passed. '
 const summary=s.passed?'Chapter challenge passed'+(weak.length?'<p>Review next · '+weak.map(([j])=>entryName(items[j])).join(' · ')+'</p>':''):
 message||baseline+'Choose a skill or follow the recommendation. Reach 4/5 in each to unlock the mixed challenge.'
 tutorPage('<small>Skill map · '+Math.floor(total*20/items.length)+'%</small><h1>'+ch.title+'</h1><p>'+summary+'</p>'+
 btn(action+' →',ready&&!s.task&&!s.final?'tutorFinal()':'tutorNext('+current+')')+
 '<div class="tutorMap">'+items.map((e,j)=>{
  const x=s.skills[j],d=s.diag.find(a=>a.j===j)
  const note=diagnostic?'':x.pending?'One check passed':x.level>=4?'Independent':x.level?['','Recognized','Following','With help'][x.level]:d?d.ok?'Starting check passed':'Needs practice':'Unchecked'
  const label=(current===j?'› ':'')+(diagnostic?'Skill '+(j+1):entryName(e))
  const body='<span>'+label+'<em>'+note+'</em></span><span class="blocks">'+'█'.repeat(x.level)+'░'.repeat(5-x.level)+' '+x.level+'/5</span>'
  return s.task||s.final||s.retest?'<div class="row">'+body+'</div>':btn(body,'tutorNext('+j+')','row')
 }).join('')+'</div><p class="tutorNote">A level takes two checks including writing from memory. Level 5 is reserved for a human review of your explanation and an edge case.</p>'+tutorTransfer())
}
function tutorTransfer(){
 return '<details><summary>Save or resume</summary><p>Saved automatically on this device. Copy this chapter record to another browser or paste a saved record here to replace this chapter’s tutor progress.</p><textarea aria-label="Chapter record" id="tutorRecord" spellcheck="false">'+JSON.stringify([tutor.key,tutor.s]).replaceAll("&","&amp;").replaceAll("<","&lt;")+'</textarea>'+btn('Restore chapter','tutorRestore()','secondary')+'<div id="restoreStatus" role="status"></div></details>'
}
function tutorRestore(){
 const {items,key}=tutor
 const int=(n,max=1e8)=>Number.isInteger(n)&&n>=0&&n<=max
 const index=n=>int(n,items.length-1)
 const kind=k=>['check','apply','write','reason','pair','reverse','probe'].includes(k)
 try{
  const [id,s]=JSON.parse(document.getElementById('tutorRecord').value)
  const valid=id===key&&index(s.focus)&&int(s.turn)&&Array.isArray(s.skills)&&s.skills.length===items.length&&
   s.skills.every(x=>int(x.level,4)&&int(x.miss)&&int(x.due)&&(!x.pending||kind(x.pending)))&&
   Array.isArray(s.diag)&&s.diag.length<=Math.min(5,items.length)&&s.diag.every(d=>index(d.j)&&typeof d.ok==='boolean')&&
   (!s.final||Array.isArray(s.final)&&s.final.every(([j,k])=>index(j)&&kind(k)))&&
   (!s.retest||index(s.retest.j)&&kind(s.retest.kind))&&
   (!s.task||index(s.task.j)&&kind(s.task.kind)&&['diagnostic','study','final','review','retest'].includes(s.task.mode)&&int(s.task.retry,1))
  if(!valid||(s.missed&&!kind(s.missed)))throw Error()
  if(s.task)s.task.order=mix(tutorCard(s.task.j,s.task.kind).answers.map((_,i)=>i))
  tutorStore[key]=s
  tutorStart(tutor.entry.id)
 }catch{
  document.getElementById('restoreStatus').textContent='Use a valid record for this chapter.'
 }
}

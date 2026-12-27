// Section budgets in minutes. Counts are practice targets, not official item counts.
const mockPlan={
 5:[[20,21,0,0,0],[40,0,16,6,0],[30,0,0,0,24]],
 4:[[25,28,0,0,0],[55,0,19,10,0],[35,0,0,0,28]],
 3:[[30,35,0,0,0],[70,0,23,16,0],[40,0,0,0,28]],
 2:[[105,32,22,21,0],[50,0,0,0,32]],
 1:[[110,25,23,23,0],[55,0,0,0,27]]
}
const sectionName=([,v,g,,l])=>l?'Listening':v&&g?'Language knowledge & reading':v?'Vocabulary & kanji':'Grammar & reading'
const mockSize=row=>row.slice(1).reduce((a,b)=>a+b,0)
let timed=JSON.parse(localStorage.getItem('michi-timed')||'null'),clockId
function saveTimed(){localStorage.setItem('michi-timed',JSON.stringify(timed))}
function mockIntro(n=state.target||5){
 const plan=mockPlan[n]
 show(`<small>Full-length practice</small><h1>N${n} timed exam</h1>
 <div class="tabs">${levels.map(l=>btn('N'+l,'mockIntro('+l+')',l===n?'primary':'secondary')).join('')}</div>
 ${timed?'<div class="box">N'+timed.n+' · Section '+(timed.section+1)+'<p>'+btn('Resume exam','mockPage()')+'</p></div>':''}
 <p>${plan.reduce((s,a)=>s+mockSize(a),0)} questions · ${plan.reduce((s,a)=>s+a[0],0)} minutes</p>
 ${plan.map(row=>'<div class="row"><span>'+sectionName(row)+'</span><span>'+mockSize(row)+' items · '+row[0]+' min</span></div>').join('')}
 <p>Each section runs in real time, even if you leave. Take a break between sections. Unanswered items count as missed.</p>
 <p>This independent practice uses furigana, English choices, short readings and synthesized Japanese audio. The timing follows JLPT sections. Questions and raw scores are unofficial.</p>
 <div class="line">${btn('Test audio',"playJapanese('こんにちは。',this)",'secondary')}
 ${btn(timed?'Replace exam with N'+n:'Start N'+n+' →','beginMock('+n+')')}</div>
 ${state['mock'+n]?'<p>Last result · '+state['mock'+n]+'</p>':''}
 ${btn('Back to exams','exam()','secondary')}${credit}`,2)
 n5Route('timed')
}
function makeSections(n){
 const [words,kanji,grammar]=library[n]
 const decks=[mix(words),mix(kanji),mix(grammar)]
 const sentences=mix(grammar.flatMap(g=>g[3]))
 const prior=new Set(state['mockPrev'+n]||[])
 const keyOf=x=>plain(x).slice(0,100)
 for(const bank of [...decks,sentences])bank.sort((a,b)=>Number(prior.has(keyOf(a[0])))-Number(prior.has(keyOf(b[0]))))
 const used=new Set()
 function draw(bank){
  while(bank.length){
   const a=bank.shift(),key=keyOf(a[0])
   if(!used.has(key)&&a[1]&&a[1].length<240){used.add(key);return a}
  }
  throw Error('Insufficient unique prompts')
 }
 function item(q,choices,type,detail){
  const answer=choices[0]
  return {q,options:mix(choices),answer,type,detail,choice:null}
 }
 function alternatives(a,bank){
  const seen=new Set([a[1]])
  for(const b of mix(bank.slice(0,100)))if(b[1]&&b[1].length<220&&(!a[4]||b[4]!==a[4])){
   if([...seen].some(x=>x.toLowerCase().split(/[,;] */).some(y=>b[1].toLowerCase().split(/[,;] */).includes(y))))continue
   seen.add(b[1]);if(seen.size===4)break
  }
  return [...seen]
 }
 return mockPlan[n].map(([minutes,v,g,r,l])=>{
  const items=[]
  for(let i=0;i<v;i++){
   const t=i%3===2?1:0,a=draw(decks[t])
   items.push(item(a[0],alternatives(a,library[n][t]),names[t],t?'Readings · '+a[2]:a[3].length?example(a[3][0]):a[1]))
  }
  for(let i=0;i<g;i++){
   const a=draw(decks[2])
   const ex=a[3][0]
   const puzzle=i%2===0&&recallPhrase(a)
   if(puzzle){
    const choices=new Set([puzzle.original])
    for(const other of mix(grammar)){
     if(choices.size===4)break
     const alt=recallPhrase(other)
     if(alt&&other!==a&&plain(alt.original)!==plain(puzzle.original)&&!alt.gap.includes(puzzle.original))choices.add(alt.original)
    }
    items.push(item(puzzle.gap+'<br><em>'+puzzle.en+'</em>',[...choices],'Grammar',puzzle.jp+'<br>'+a[1]))
    continue
   }
   const prompt=i%2?a[0]:a[0]+'<br>'+ex[0]
   items.push(item(prompt,alternatives(a,grammar),'Grammar',a[5]+'<br>'+ex[1]))
  }
  if(r){
   const texts=mix(passages.filter(p=>+p[0]===n)).sort((a,b)=>Number(prior.has(keyOf(a[1])))-Number(prior.has(keyOf(b[1]))))
   for(const [,jp,q,a,b,c,d,note] of texts.slice(0,2))items.push(item(jp+'<br>'+q,[a,b,c,d],'Reading',note))
  }
  for(let i=0;i<(l||r-2);i++){
   const a=draw(sentences)
   items.push(item(a[0],alternatives(a,sentences),l?'Listening':'Sentence meaning',a[1]))
  }
  return {minutes,items}
 })
}
function beginMock(n){
 if(timed&&!confirm('Replace your current timed exam and its saved answers?'))return
 timed={n,sections:makeSections(n),section:0,pos:0,deadline:null}
 state['mockPrev'+n]=timed.sections.flatMap(s=>s.items.map(x=>plain(x.q.split('<br>')[0]).slice(0,100)))
 save();startSection()
}
function startSection(){
 timed.deadline=Date.now()+timed.sections[timed.section].minutes*60000
 timed.pos=0;saveTimed();mockPage()
}
function mockPage(){
 if(!timed)return mockIntro()
 const {section,n,pos,deadline}=timed
 const {minutes,items}=timed.sections[section]
 const label=sectionName(mockPlan[n][section])
 if(!deadline){
  show('<small>N'+n+' · Break</small><h1>'+label+'</h1><p>'+items.length+' questions · '+minutes+' minutes. Begin when ready.</p>'+btn('Start section','startSection()'),2)
  return n5Route('timed')
 }
 if(deadline<=Date.now())return endSection(true)
 const a=items[pos],audio=a.type==='Listening'
 show(`<div class="line"><span>N${n} · ${label}</span><b id="timer"></b></div>
 ${track(pos+1,items.length)}<small>${pos+1} / ${items.length} · ${a.type}</small>
 ${audio?btn('Play Japanese','playJapanese(timed.sections[timed.section].items[timed.pos].q,this)')+'<details><summary>Use transcript instead</summary><div class="jp">'+a.q+'</div></details>':'<div class="jp">'+a.q+'</div>'}
 <em>${a.type==='Reading'?'Answer from the passage.':a.q.includes('＿＿')?'Complete the sentence.':'Choose the closest meaning.'}</em>
 ${a.options.map((x,i)=>btn(x,'selectMock('+i+')','answer'+(a.choice===x?' selected':''))).join('')}
 <div class="line">${pos?btn('← Back','moveMock(-1)','secondary'):''}
 ${pos+1<items.length?btn('Next →','moveMock(1)'):btn('Submit section','endSection(false)')}</div>
 <details><summary id="openCount"></summary><div class="tabs">${items.map((x,i)=>btn(i+1,'moveMock('+(i-pos)+')',x.choice?'primary':'secondary')).join('')}</div></details>`,2)
 n5Route('timed')
 function tick(){
  const left=Math.ceil((deadline-Date.now())/1000)
  if(left<=0)return endSection(true)
  document.querySelector('#timer').textContent=pad(Math.floor(left/60))+':'+pad(left%60)
 }
 mockCount();clockId=setInterval(tick,1000);tick()
}
function mockCount(){
 const items=timed.sections[timed.section].items
 document.querySelector('#openCount').textContent=items.filter(x=>x.choice==null).length+' unanswered · Jump to question'
}
function selectMock(j){
 if(Date.now()>=timed.deadline)return endSection(true)
 const a=timed.sections[timed.section].items[timed.pos]
 a.choice=a.options[j];saveTimed()
 document.querySelectorAll('.answer').forEach((el,i)=>el.classList.toggle('selected',i===j))
 mockCount()
}
function moveMock(d){timed.pos+=d;saveTimed();mockPage()}
function endSection(expired){
 if(!expired&&!confirm('Submit this section? Any blank answers count as missed.'))return
 clearInterval(clockId)
 if(timed.section+1<timed.sections.length){
  timed.deadline=null;timed.section++;timed.pos=0;saveTimed();return mockPage()
 }
 const {n,sections}=timed
 const all=sections.flatMap(s=>s.items)
 const wrong=all.filter(a=>a.answer!==a.choice)
 for(const a of all)record([a.q,[a.answer,...a.options.filter(x=>x!==a.answer)],n,a.type,a.detail],a.answer===a.choice,false)
 const score=state['mock'+n]=(all.length-wrong.length)+' / '+all.length
 timed=null;saveTimed();save()
 show(`<small>N${n} · Raw practice result</small><h1>${score}</h1>
 ${sections.map(({items},s)=>'<div class="row"><span>'+sectionName(mockPlan[n][s])+'</span><span>'+items.filter(x=>x.choice===x.answer).length+' / '+items.length+'</span></div>').join('')}
 <p>${btn('Review mistakes','review()')} ${btn('New exam','mockIntro('+n+')','secondary')}</p>
 ${wrong.map(a=>'<details class="n5unit"><summary>'+a.type+' · '+(a.choice?'Missed':'Unanswered')+'</summary><div class="jp">'+a.q+'</div><p>Answer · '+a.answer+'</p>'+a.detail+'</details>').join('')}`,2)
}

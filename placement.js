// Only paired, explicitly indexed items can award course credit.
// A separate marker distinguishes credit from finishing a lesson by study.
const placementSize=()=>state.paper?.extended?120:state.paper?.queue.length||60
const tested=(n,i)=>progress(n).tested?.includes(i)
function studied(n,i){
 const p=progress(n)
 if(p.tested)p.tested=p.tested.filter(x=>x!==i)
}
function placementLabel(n,i){
 return tested(n,i)?'<em class="placed">✓ Tested out</em>':''
}
function conceptName(n,i){
 return n===5?n5Content[i][0]:library[n][2][i][0]
}
function placementLink(n,i){
 return btn('<span>N'+n+' · '+pad(i+1)+'</span><span class="pattern">'+conceptName(n,i)+'</span><i>→</i>',pathAction(n,i),'row')
}
function placementSummary(){
 const result=state.placement
 if(!result)return ''
 const {target,gaps}=result
 const candidate=gaps.find(([n,i])=>!progress(n).done.includes(i))
 const n=candidate?.[0]??target
 const i=candidate?.[1]??progress(n).next
 return '<div class="suggestion"><small>Placement · '+(candidate?'Review next':'Recommended course')+'</small>'+
 (candidate?placementLink(n,i):pathBanner(n))+'</div>'
}
function placementOptions(){
 const saved=state.paper
 return `<p>Answer both checks for a lesson correctly to test out. Credit counts toward course progress. A miss or “Unsure” keeps the topic open. Retakes preserve prior credit.</p>
 ${saved?'<div class="box"><h3>In progress</h3><p>'+btn('Resume · '+(saved.pos+1)+' / '+placementSize(),'resumeTest()')+'</p></div>':''}
 <div class="placementOptions">${btn('<span>Standard<em>60 questions · 15 lessons across N5–N1</em></span><i>→</i>','beginPlacement(false)','row')}
 ${btn('<span>Extended adaptive<em>120 questions · 45 lessons. The last 60 questions adjust to your answers.</em></span><i>→</i>','beginPlacement(true)','row')}</div>
 <p class="credit">The first 60 questions set your starting level. Kana is scored separately. Extra checks refine your lesson recommendations. Progress saves on this device.</p>
 ${placementSummary()}${state.placement?lessonReport():''}`
}
function beginPlacement(extended){
 if(state.paper&&!confirm('Start a new exam? Only the unfinished attempt will be replaced.'))return
 newTest(0,extended)
}
function pairFor(n,i){
 if(n===5){
  const [, ,rule,text,en,,prompt,key,wrong,why]=n5Content[i]
  const jp=text.replace(/[{}]/g,'')
  const options=[en,...mix(n5Content.filter((a,j)=>j!==i&&a[4]!==en)).slice(0,3).map(a=>a[4])]
  return [[jp,options,n,'Sentence meaning',rule,i],[prompt,[key,wrong],n,i>=54?'Reading':'Grammar',why,i]]
 }
 const bank=library[n][2],g=bank[i]
 const ex=mix(g[3])[0]
 const definition=meaningChoices(g,mix(bank))
 const translations=[ex[1],...mix(bank.filter(a=>a!==g)).map(a=>a[3][0][1]).filter(x=>x!==ex[1]).slice(0,3)]
 return [[g[0],definition,n,'Grammar',g[5],i],[ex[0],translations,n,'Sentence meaning',g[0]+' · '+g[1],i]]
}
function samplePairs(n,count,used,near=[]){
 const p=progress(n)
 const ids=mix(Array.from({length:totalLessons(n)},(_,i)=>i))
 const rank=i=>(p.done.includes(i)?100:0)+(near.length?Math.min(...near.map(x=>Math.abs(x-i))):0)
 ids.sort((a,b)=>rank(a)-rank(b))
 const picked=[]
 for(const i of ids){
  const pair=pairFor(n,i)
  if(pair.some(([q])=>used.has(q)))continue
  for(const item of pair){used.add(item[0]);picked.push(item)}
  if(picked.length===2*count)break
 }
 return picked
}
function nextAdaptiveBatch(){
 // Re-estimate after each block. Move up for strong answers, down for gaps.
 const previous=queue.slice(-10)
 let n
 if(queue.length===60)n=startingLevel()
 else{
  const hits=previous.filter(x=>!miss.includes(x)).length
  n=Math.max(1,Math.min(5,previous[0][2]+(hits>=8?-1:hits<=4?1:0)))
 }
 const used=new Set([...queue.map(x=>x[0]),...placementPrior])
 const next=[]
 for(const l of levels.slice().sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))){
  const near=miss.filter(x=>x[2]===l&&Number.isInteger(x[5])).map(x=>x[5])
  next.push(...samplePairs(l,5-next.length/2,used,near))
  if(next.length===10)break
 }
 queue.push(...mix(next))
 state.prev0=queue.map(x=>x[0])
}
function startingLevel(){
 return levels.find(n=>{
  const a=queue.slice(0,60).filter(x=>x[2]===n)
  return a.length&&a.filter(x=>!miss.includes(x)).length/a.length<.75
 })||1
}
function placementCredit(){
 const pairs=new Map(),earned=[],gaps=[]
 for(const item of queue){
  const [,,n,,,i]=item
  if(!levels.includes(n)||!Number.isInteger(i)||i<0||i>=totalLessons(n))continue
  const key=n+'-'+i
  if(!pairs.has(key))pairs.set(key,{n,i,items:[]})
  pairs.get(key).items.push(item)
 }
 if(!pairs.size)return '<p>This earlier exam has no lesson IDs. Take a new placement for individual lesson credit.</p>'
 for(const {n,i,items} of pairs.values()){
  const p=progress(n)
  if(items.length!==2||items[0][0]===items[1][0]||p.done.includes(i))continue
  const wrong=items.filter(x=>miss.includes(x)).length
  if(wrong){gaps.push([n,i,wrong]);continue}
  p.done.push(i)
  p.tested??=[];p.tested.push(i)
  schedulePattern(n,i)
  earned.push([n,i])
 }
 const target=startingLevel()
 gaps.sort(([n,i,w],[m,j,v])=>Math.abs(n-target)-Math.abs(m-target)||v-w||m-n||i-j)
 for(const n of levels){
  const p=progress(n),gap=gaps.find(a=>a[0]===n)
  if(gap)p.next=gap[1]
  else if(p.done.includes(p.next))p.next=Array.from({length:totalLessons(n)},(_,i)=>i).find(i=>!p.done.includes(i))??0
 }
 state.placement={target,earned,gaps}
 return placementSummary()+lessonReport()
}
function lessonReport(){
 const {earned,gaps}=state.placement
 const pending=gaps.filter(([n,i])=>!progress(n).done.includes(i))
 return '<p>Last attempt · '+earned.length+' newly tested out · '+pending.length+' still to study</p>'+
  (earned.length?'<details class="n5unit"><summary>Lessons tested out</summary>'+earned.map(([n,i])=>placementLink(n,i)).join('')+'</details>':'')+
  (pending.length?'<details class="n5unit"><summary>Lessons to study</summary>'+pending.map(([n,i])=>placementLink(n,i)).join('')+'</details>':'')
}

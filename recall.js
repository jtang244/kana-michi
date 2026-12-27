// Due dates are local calendar days. Keep only small keys and interval history.
const dueDates=state.intervals??={}
function schedulePattern(n,i){
 const key='g'+n+'-'+i
 dueDates[key]??=[dayNumber()+1,1]
}
function scheduleItem(key,learned){
 if(learned)dueDates[key]??=[dayNumber()+1,1]
 else delete dueDates[key]
}
for(const n of levels)for(const i of progress(n).done)schedulePattern(n,i)
for(const key of Object.keys(state.learned))dueDates[key]??=[dayNumber(),0]
function dueNow(){
 return Object.keys(dueDates).filter(key=>dueDates[key][0]<=dayNumber()).sort((a,b)=>dueDates[a][0]-dueDates[b][0])
}
function dueBanner(){
 const count=dueNow().length
 return btn('<span>Spaced review<em>'+count+' due today · '+Object.keys(dueDates).length+' scheduled</em></span><i>→</i>','reviewDesk()','row')
}
let reviewQueue,reviewCards,reviewCount
function reviewDesk(){
 const due=dueNow(),dates=Object.values(dueDates).map(a=>a[0]).filter(day=>day>dayNumber())
 show('<small>Spaced review</small><h1>'+due.length+' due today</h1><p>Complete a lesson or mark an item learned to start reviewing it tomorrow. Recall it before you reveal the answer.</p>'+
 (due.length?btn('Review up to 20 →','beginRecall()'):'<p>No cards due.</p>')+
 '<p>Correct answers increase the interval. “Again” returns the card this session and schedules it for tomorrow.</p>'+
 (dates.length?'<em>Next scheduled date · '+new Date(Math.min(...dates)*86400000).toLocaleDateString('en',{timeZone:'UTC',month:'long',day:'numeric'})+'</em>':'')+
 '<br>'+btn('Back to Review','review()','secondary'),5)
}
function beginRecall(){
 reviewQueue=dueNow().slice(0,20);reviewCount=0
 reviewCards=new Map()
 for(const t of [0,1])for(const item of learnedBank(t))reviewCards.set(itemKey(t,item),[item[0],item[1],names[t]])
 recallCard()
}
function recallCard(){
 if(!reviewQueue.length)return show('<small>Spaced review</small><h1>Session complete</h1><p>'+reviewCount+' cards reviewed · '+dueNow().length+' still due</p>'+btn('Review schedule','reviewDesk()'),5)
 const key=reviewQueue[0]
 let card=reviewCards.get(key)
 if(key.startsWith('g')){
  const [n,i]=key.slice(1).split('-').map(Number)
  if(n===5){
   const [, ,rule,text,en]=n5Content[i]
   card=[text.replace(/[{}]/g,''),en+'<p>'+rule+'</p>','N5']
  }else{
   const [jp,m,,ex]=library[n][2][i]
   card=[jp,m+example(ex[0]),'N'+n+' grammar']
  }
 }
 if(!card){delete dueDates[key];reviewQueue.shift();save();return recallCard()}
 const gap=Math.min(180,Math.max(2,dueDates[key][1]*2))
 show(`<small>${card[2]} · ${reviewQueue.length} remaining</small><div class="box jp">${card[0]}</div>
 <details class="recall"><summary>Reveal meaning</summary><p>${card[1]}</p>
 <div class="tabs">${btn('Again','rateCard(0)','secondary')}${btn('Hard · 1d','rateCard(1)','secondary')}${btn('Good · '+gap+'d','rateCard('+gap+')')}</div></details>`,5)
}
function rateCard(days){
 const key=reviewQueue.shift(),repeated=dueDates[key][0]>dayNumber()
 if(!repeated)reviewCount++
 if(!days&&!repeated)reviewQueue.push(key)
 const gap=days&&!repeated?days:1
 dueDates[key]=[dayNumber()+gap,gap]
 save();recallCard()
}

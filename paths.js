// The boundaries are indices in OpenJLPT v0.3.0, in teaching order.
const chapters={
 4:[[0,'Giving and receiving'],[6,'Actions and their results'],[12,'Time and impressions'],[18,'Plans and decisions'],[25,'Ability, voice and intention'],[32,'Commands and conditions'],[40,'Reasons, purpose and change'],[50,'Desires and expectations'],[57,'Quoting and explaining'],[63,'Stages of an action'],[70,'Limits and obligations'],[77,'Respectful communication'],[84,'Advice and suggestions'],[90,'Amounts and requests']],
 3:[[0,'Drawing conclusions'],[8,'Advice, rules and intentions'],[16,'Contrasts and sources'],[25,'Character and resemblance'],[30,'Certainty, timing and degree'],[40,'Emphasis and perspective'],[50,'Changes and causes'],[60,'Unexpected events and feelings'],[68,'Conditions and reported speech'],[75,'Rephrasing and expectations'],[82,'Wishes and tendencies'],[90,'Judgment and constraints']],
 2:[[0,'Formal situations and evidence'],[10,'Triggers, risks and necessity'],[20,'Possibilities and reactions'],[30,'Outcomes and reasons'],[40,'Viewpoints and consequences'],[50,'Concessions and ongoing change'],[60,'Difficulty and prerequisites'],[70,'Limits, responses and certainty'],[80,'Recommendations and formal settings'],[90,'Scope and sudden events'],[100,'Exceptions and qualifications'],[110,'Alternatives, risk and resolve'],[117,'Expectations and examples']],
 1:[[0,'Parallel events and emphasis'],[10,'Distinctive traits and constraints'],[20,'Intense reactions and literary forms'],[30,'Consequences and inevitability'],[40,'Obligations and evaluations'],[50,'Concessions and reservations'],[60,'Alternatives and circumstances'],[70,'Standards, scope and comparison'],[80,'Prohibitions and strong judgments'],[90,'Formal occasions and purpose'],[100,'Commitment and criticism'],[110,'Concession, degree and context']]
}
const progress=n=>state['n'+n]??={next:0,done:[]}
const titleCase=n=>['','Advanced','Upper intermediate','Intermediate','Elementary','Foundations'][n]
const totalLessons=n=>n===5?60:library[n][2].length
const pathLink=(n,i)=>n5Route('n'+n+(i==null?'':'-'+(i+1)))
const pathAction=(n,i)=>n===5?'n5Lesson('+i+')':'openPattern('+n+','+i+')'
const pathTabs=()=>'<div class="tabs">'+levels.map(n=>btn('N'+n,'pathHome('+n+')','secondary')).join('')+'</div>'
function pathBanner(n){
 return btn('<span>JLPT N'+n+' · '+titleCase(n)+'<em>'+progress(n).done.length+' of '+totalLessons(n)+' lessons complete</em></span><i>→</i>','pathHome('+n+')','row dailyBanner')
}
function pathUnit(n,i){
 return n===5?Math.floor(i/6):chapters[n].findLastIndex(([j])=>i>=j)
}
function pathEnd(n,u){
 return n===5?(u+1)*6:chapters[n][u+1]?.[0]??totalLessons(n)
}
function checkpointButton(n,u){
 const last=state.checkpoints?.[n+'-'+u]
 return btn('Cumulative test · Units 1–'+(u+1)+(last?' · '+last:''),'checkpoint('+n+','+u+')','secondary')
}
function pathHome(n,u=pathUnit(n,progress(n).next)){
 if(n===5)return n5Home(u)
 const {next,done}=progress(n),bank=library[n][2]
 show(`<small>Course library · N${n}</small><h1>${titleCase(n)} Japanese</h1>
 ${pathTabs()}<p>${focus[n]}</p>${track(done.length,bank.length)}<em>${done.length} of ${bank.length} lessons complete</em>
 <section class="box"><small>${done.length===bank.length?'Course complete':'Lesson '+pad(next+1)}</small>
 <div class="jp" lang="ja">${bank[next][0]}</div><p>${bank[next][1]}</p>
 ${btn('Open lesson →',pathAction(n,next))}</section>
 <div class="line"><h2>Units</h2>${btn('Timed exam','mockIntro('+n+')','secondary')}</div>
 ${chapters[n].map(([start,title],j)=>{
  const end=pathEnd(n,j)
  return `<details class="n5unit" name="unit" ${u===j?'open':''}><summary>${pad(j+1)}　${title}<em>${done.filter(i=>i>=start&&i<end).length} / ${end-start} complete</em></summary>
  ${bank.slice(start,end).map(([jp,en],k)=>btn('<span class="num">'+(done.includes(start+k)?'✓':pad(start+k+1))+'</span><span class="pattern">'+jp+'<em>'+en+'</em>'+placementLabel(n,start+k)+'</span><i>→</i>',pathAction(n,start+k),'row')).join('')}
  ${checkpointButton(n,j)}</details>`
 }).join('')}
 <p>Each lesson introduces one grammar pattern. Learn the first three words and the first kanji for the quiz. The remaining cards are extra practice.</p>
 ${btn('N'+n+' reference','guide('+n+')','secondary')} ${btn('Speaking & listening','lab('+n+')','secondary')}${credit}`,0)
 pathLink(n)
}

// Distribute examples' vocabulary first, then share remaining cards across the level.
const courseBanks={}
function getBanks(n){
 if(n===5)return [n5Words,n5Kanji]
 if(courseBanks[n])return courseBanks[n]
 const texts=library[n][2].map(g=>g[3].map(ex=>plain(ex[0])).join(' '))
 return courseBanks[n]=library[n].slice(0,2).map((bank,t)=>{
  const groups=texts.map(()=>[]),left=[]
  const cap=Math.floor(bank.length/groups.length)
  for(const a of bank){
   const i=texts.findIndex((s,j)=>groups[j].length<cap&&s.includes(a[4])&&(t||a[4].length>1))
   if(i>=0)groups[i].push(a)
   else left.push(a)
  }
  for(let size=1;left.length;size++)for(const g of groups)if(left.length&&g.length<size)g.push(left.pop())
  return groups
 })
}
function openPattern(n,i,entry){
 const g=library[n][2][i]
 if(!g)return pathHome(n)
 const [term,meaning,,examples,,form]=g
 const [v,k]=getBanks(n)
 const [first,second]=examples
 const slides=[
 {label:'How it works',html:'<div class="jp" lang="ja">'+term+'</div><p>'+meaning+'</p><div class="illustration">'+form+'</div><details><summary>Form guide</summary>Stem means remove ます. Dict is the dictionary form. Plain includes casual positive, negative and past endings. な and い identify adjective types.</details>'},
 exampleSlide(['Read aloud. Where does the pattern attach?',...first],1),
 {label:'Quick check',check:[first[0],first[1],second[1],meaning]},
 exampleSlide([usage[n][i],...second],1),
 recallSlide(g),
 {label:'Listen and repeat',audio:examples.at(-1),html:()=>audioCard()},
 {label:'Kanji practice',characters:k[i]},
 {label:'Word practice · First 3 in focus',words:v[i]}
 ]
 deck={n,i,advanced:true,slides,title:term,chapter:chapters[n][pathUnit(n,i)][1],section:'N'+n+' · '+pad(i+1),index:0,word:0,char:0,select:btn('← Course','pathHome('+n+')','')}
 if(entry)connectTopic(entry)
 progress(n).next=i;save();slide(0)
}
function characterCard(j){
 closeDefinition()
 const {n,i}=deck,list=getBanks(n)[1][i],k=list[j]
 deck.char=j
 const [on,kun]=k[2].split(' ')
 const sample=library[n][0].find(w=>w[4].includes(k[4])&&w[4]!==k[4])
 document.querySelector('#slideBody').innerHTML=`<div class="jp" lang="ja">${k[0]}</div><p>${k[1]}</p>
 <div>On · ${on||'—'}<br>Kun · ${kun||'—'}<br>${k[5]} strokes</div>
 ${sample?'<div class="sample"><div lang="ja">'+sample[0]+'</div>'+sample[1]+'</div>':''}
 ${markButton(1,k,'courseBanks['+n+'][1]['+i+']['+j+']')}
 <div class="wordNav"><button class="secondary" aria-label="Previous kanji" onclick="characterCard(${j-1})" ${j?'':'disabled'}>‹</button> Kanji ${j+1} of ${list.length}
 <button class="secondary" aria-label="Next kanji" onclick="characterCard(${j+1})" ${j+1<list.length?'':'disabled'}>›</button></div>`
 lessonLinks({kanji:k})
}
function patternItems(n,i){
 const [v,k]=getBanks(n)
 const words=v[i].slice(0,3),w=mix(words)[0],kanji=k[i][0]
 const g=library[n][2][i],ex=g[3].at(-1)
 return [[w[0],meaningChoices(w,words),i,'Vocabulary',w[1]],
 [kanji[0],meaningChoices(kanji,[kanji,...progress(n).done.slice(-5).map(j=>k[j][0])]).slice(0,3),i,'Kanji','Readings · '+kanji[2]],
 [ex[0],[ex[1],g[3][0][1]],i,'Sentence meaning',g[0]+' · '+g[1]]]
}
let pathSession
function patternQuiz(n,i){
 pathSession={n,i}
 start(patternItems(n,i),8)
}
function checkpoint(n,u){
 const end=pathEnd(n,u),recent=u?pathEnd(n,u-1):0
 const [v,k]=getBanks(n)
 const ids=Array.from({length:end},(_,i)=>i)
 const q=[]
 for(const t of [0,1]){
  const bank=ids.flatMap(i=>t?k[i]:v[i].slice(0,3))
  const picks=mix(bank).slice(0,3)
  for(const a of picks)q.push([a[0],meaningChoices(a,mix(bank)),n,names[t],a[1]])
 }
 const chosen=[...mix(ids.slice(recent)).slice(0,3),...mix(ids.slice(0,recent)).slice(0,3)]
 for(const i of [...new Set([...chosen,...mix(ids)])].slice(0,6)){
  if(n===5){
   const [,,,,,,prompt,key,wrong,why]=n5Content[i]
   q.push([prompt,[key,wrong],n,'Grammar',why])
  }else{
   const g=library[n][2][i],ex=g[3][1]
   const choices=[ex[1],...mix(ids.filter(j=>j!==i)).slice(0,2).map(j=>library[n][2][j][3][1][1])]
   q.push([ex[0],choices,n,'Sentence meaning',g[0]+' · '+g[1]])
  }
 }
 pathSession={n,u}
 start(mix(q),8)
}
function pathResults(){
 const {n,i,u}=pathSession,p=progress(n)
 const score=(queue.length-miss.length)+' / '+queue.length
 const back=btn('Back to course','pathHome('+n+','+(u??pathUnit(n,i))+')','secondary')
 if(u!=null){
  state.checkpoints??={}
  if(!pathSession.retry)state.checkpoints[n+'-'+u]=score
  save()
  show('<small>N'+n+' · Units 1–'+(u+1)+'</small><h1>'+score+'</h1><p>'+back+'</p>'+(miss.length?btn('Retry missed','pathSession.retry=true;start(miss,8)'):'All correct.'),0)
  return
 }
 if(miss.length&&topicResult(n,i,score))return
 if(miss.length)return show('<small>Lesson review</small><h1>'+score+'</h1><p>Clear the missed items to complete this lesson.</p>'+btn('Retry missed','start(miss,8)')+' '+btn('Read again',pathAction(n,i),'secondary'))
 studied(n,i)
 if(!p.done.includes(i))p.done.push(i)
 const next=library[n][2].findIndex((_,j)=>j>i&&!p.done.includes(j))
 p.next=next<0?Math.max(0,library[n][2].findIndex((_,j)=>!p.done.includes(j))):next
 schedulePattern(n,i);save()
 if(topicResult(n,i,score))return
 const unitIndex=pathUnit(n,i)
 show('<small>N'+n+' · Lesson complete</small><h1>'+score+'</h1><p>'+p.done.length+' of '+totalLessons(n)+' complete</p>'+
 (p.done.length===totalLessons(n)?btn('Timed exam','mockIntro('+n+')'):btn('Next lesson →',pathAction(n,p.next)))+' '+back+
 (i+1===pathEnd(n,unitIndex)?'<p>'+checkpointButton(n,unitIndex)+'</p>':''))
 pathLink(n)
}

// Replace whole writing units only. Never split a kanji from its reading.
function recallPhrase(g){
 const forms=g[0].split(' / ').map(f=>plain(f).replace(/（[^）]*）/g,'').replace(/^〜/,'').trim())
  .filter(s=>s.length>=2&&/^[ぁ-ん一-龯々ー]+$/.test(s)).sort((a,b)=>b.length-a.length)
 for(const [jp,en] of g[3]){
  const pieces=jp.match(/<ruby[^>]*>.*?<\/ruby>|[^<]/gu)
  if(!pieces||pieces.join('')!==jp)continue
  for(const form of forms){
   for(let start=0;start<pieces.length;start++){
    let s=''
    for(let j=start;j<pieces.length&&s.length<form.length;j++){
     s+=plain(pieces[j])
     if(s!==form)continue
     const original=pieces.slice(start,j+1).join('')
     const reading=plain(original.replace(/<ruby[^>]*>.*?<rt>(.*?)<\/rt><\/ruby>/g,'$1'))
     if(plain(jp).length<s.length+3)continue
     const gap=pieces.slice(0,start).join('')+'＿＿'+pieces.slice(j+1).join('')
     return {gap,original,reading,jp,en}
    }
   }
  }
 }
}
function recallSlide(g){
 const puzzle=recallPhrase(g)
 if(!puzzle){
  const [jp,en]=g[3].at(-1)
  return {label:'Try it aloud',html:'<p>Say this in Japanese using the pattern you just studied.</p><p>'+en+'</p><details><summary>Compare an example</summary><div class="jp">'+jp+'</div></details>'}
 }
 return {label:'Rebuild the example',puzzle,html:`
  <div class="jp" lang="ja">${puzzle.gap}</div><p>${puzzle.en}</p>
  <form class="writing" onsubmit="checkPhrase(event)">
  <label>Type the missing expression or reading<input lang="ja" name="phrase" required autocomplete="off" spellcheck="false"></label>
  <button class="secondary">Check</button>
  <div role="status"></div></form>
  <details><summary>Reveal original</summary><div class="jp">${puzzle.jp}</div></details>`}
}
function checkPhrase(event){
 event.preventDefault()
 const form=event.currentTarget
 const {original,reading}=deck.slides[deck.index].puzzle
 const value=normalizeTerm(form.elements.phrase.value.trim())
 const match=[plain(original),reading].some(s=>normalizeTerm(s)===value)
 form.querySelector('[role=status]').innerHTML=match?'Correct · '+original:'Try again or compare with the original expression.'
}

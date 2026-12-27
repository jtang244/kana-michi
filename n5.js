// Keep N5 progress separate from the stable lesson numbers used by legacy courses.
const n5Progress=state.n5??={done:[],next:0}
const n5Words=n5Seeds.map(group=>group.map(w=>library[5][0].find(a=>a[4]===w)))
const assigned=new Set(n5Words.flat())
// Keep near and distant demonstratives distinct even when the glossary says “that” for both.
library[5][0].filter(a=>!assigned.has(a)).forEach((a,j)=>n5Words[j%60].push(a))
n5Words[7][1]=n5Words[7][1].slice();n5Words[7][1][1]="that one near the listener"
n5Words[7][2]=n5Words[7][2].slice();n5Words[7][2][1]="that one away from both speakers"
const n5Kanji=n5Content.map((_,i)=>library[5][1].filter((a,j)=>j%60===i))
const n5Done=i=>n5Progress.done.includes(i)
const n5Route=(path='n5')=>history.replaceState(null,'',location.pathname+location.search+'#'+path)
function n5Banner(){
 return btn('<span>JLPT N5 · Beginner course<em>'+n5Progress.done.length+' of 60 lessons complete</em></span><i>→</i>','n5Home()','row dailyBanner')
}
function n5Home(group=Math.floor(n5Progress.next/6)){
 const i=n5Progress.next,count=n5Progress.done.length
 show(`<small>JLPT N5 · 10 units</small><h1>Japanese foundations</h1>
 <p>From your first kana to reading a day-trip itinerary. Each unit has six short lessons. The first three word cards in each lesson are your quiz vocabulary. The remaining cards are extra practice.</p>
 ${track(count,60)}<em>${count} of 60 lessons complete</em>
 <div class="box"><small>${count===60?'Course complete':'Up next · '+pad(i+1)}</small><h3>${count===60?'Try the N5 exam':n5Content[i][0]}</h3><br>
 ${count===60?btn('Practice exam →','newTest(5)'):btn('Open lesson →','n5Lesson('+i+')')}</div>
 <div class="line"><h2>Course units</h2>${btn('Kana drills','kana()','secondary')}</div>
 ${n5Units.map((title,u)=>`<details class="n5unit" name="unit" ${group===u?'open':''}><summary>${pad(u+1)}　${title}<em>${n5Progress.done.filter(j=>Math.floor(j/6)===u).length} / 6 complete</em></summary>
 ${n5Content.slice(u*6,u*6+6).map(([title],j)=>{
 const k=u*6+j
 return btn('<span class="num">'+(n5Done(k)?'✓':pad(k+1))+'</span><span>'+title+'</span><i>→</i>','n5Lesson('+k+')','row')
 }).join('')}
 </details>`).join('')}
 <h3>Test your progress</h3><p>Try a randomized 30-question written exam. For official listening samples, select N5 on the <a href="https://www.jlpt.jp/e/samples/sampleindex.html">JLPT samples page</a>.</p>
 ${btn('N5 practice exam →','newTest(5)')} ${btn('N5 reference','guide(5)','secondary')}${credit}`,0)
 n5Route()
}
function n5Lesson(i){
 if(!Number.isInteger(i)||!n5Content[i])return n5Home()
 const [title,ids,rule,text,en,wrong]=n5Content[i]
 const target=text.match(/\{(.+?)\}/)[1],jp=text.replace(/[{}]/g,'')
 const cards=n5Words[i]
 const slides=[exampleSlide([rule,jp,en],0)]
 if(i<3)slides.push(n5KanaSlide(i))
 slides.push({label:'Quick check',check:[en+'<br>'+text.replace(/\{.*?\}/,'＿'),target,wrong,jp]})
 if(n5Extra[i+1])slides.push(exampleSlide(n5Extra[i+1],1))
 if(ids)for(const id of ids.split(' ')){
  const [pattern,meaning,,examples]=library[5][2][id]
  const [sentence,translation]=examples.find(([s])=>plain(s)!==plain(ruby(jp)))||examples[0]
  slides.push(exampleSlide([pattern+' · '+meaning,sentence,translation],1))
 }
 for(const [j,k] of n5Kanji[i].entries()){
  const sample=library[5][0].find(w=>w[4].includes(k[4])&&w[4]!==k[4])
  const [on,kun]=k[2].split(' ')
  slides.push({label:'Kanji practice',kanji:k,html:()=>`<div class="jp" lang="ja">${k[0]}</div><p>${k[1]}</p>
   <div>On (often in compounds) · ${on||'—'}<br>Kun (native reading) · ${kun||'—'}<br>${k[5]} strokes</div>
   ${sample?'<div class="sample"><div lang="ja">'+sample[0]+'</div>'+sample[1]+'</div>':''}
   ${markButton(1,k,'n5Kanji['+i+']['+j+']')}`})
 }
 slides.push({label:'Word practice · First 3 in focus',words:cards})
 deck={i,slides,title,section:'N5 · '+pad(i+1),index:0,word:0,n5:true,select:btn('← Course','n5Home('+Math.floor(i/6)+')','')}
 n5Progress.next=i;save();slide(0)
}
function n5Practice(i){
 const [,,,,,,prompt,key,wrong,why]=n5Content[i]
 const words=n5Words[i].slice(0,3)
 const w=mix(words)[0],k=n5Kanji[i][0]
 const choices=meaningChoices(w,words)
 const known=[k,...n5Kanji[i].slice(1),...n5Progress.done.flatMap(j=>n5Kanji[j])]
 start([[w[0],choices,i,'Vocabulary',w[0]+' · '+w[1]],
 [prompt,[key,wrong],i,i>=54?'Reading':'Grammar',why],
 [k[0],meaningChoices(k,known).slice(0,3),i,'Kanji','Readings · '+k[2]]],7)
}
function n5Results(){
 const i=queue[0][2],score=(queue.length-miss.length)+' / '+queue.length
 if(miss.length){
  show('<small>N5 · Lesson '+pad(i+1)+'</small><h1>'+score+'</h1><p>Retry the questions you missed to complete this lesson.</p>'+btn('Retry missed','start(miss,7)')+' '+btn('Read again','n5Lesson('+i+')','secondary'),0)
 }else{
  if(!n5Done(i))n5Progress.done.push(i)
  let next=n5Content.findIndex((_,j)=>j>i&&!n5Done(j))
  if(next<0)next=n5Content.findIndex((_,j)=>!n5Done(j))
  n5Progress.next=Math.max(0,next)
  save()
  show('<small>Lesson complete · '+score+'</small><h1>'+n5Content[i][0]+' ✓</h1><p>'+n5Progress.done.length+' of 60 complete</p>'+
  (next<0?btn('Practice exam →','newTest(5)'):btn('Next lesson →','n5Lesson('+next+')'))+' '+btn('Course units','n5Home()','secondary'),0)
 }
 n5Route()
}
function n5Listen(){
 const el=document.querySelector('.deck .illustration .jp')
 if(!el||!window.speechSynthesis)return
 const play=document.createElement('button')
 play.textContent='Listen'
 play.className='secondary'
 play.onclick=()=>{
  const voice=speechSynthesis.getVoices().find(v=>/^ja/i.test(v.lang))
  const speech=new SpeechSynthesisUtterance(plain(el.innerHTML))
  speech.lang='ja-JP';speech.rate=.83
  if(voice)speech.voice=voice
  speech.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))play.textContent='Japanese voice unavailable'}
  speechSynthesis.cancel();speechSynthesis.speak(speech)
 }
 el.after(play)
}

// A few symbols at a time, with a separate self-check for each row.
function n5KanaSlide(i){
 const ranges=[[0,5,10,15,20,25,30,35,38,43,46],[46,51,56,61,66,71,74,77,80,83,86,89,92,95,98,101,104]]
 const breaks=i===2?[...ranges[0],...ranges[1].slice(1)]:ranges[i]
 const symbol=j=>i===2?[...chars[j]].map(c=>String.fromCharCode(c.charCodeAt(0)+96)).join(''):chars[j]
 const rows=breaks.slice(0,-1).map((start,k)=>chars.slice(start,breaks[k+1]).map((_,idx)=>[symbol(start+idx),sounds[start+idx]]))
 return {label:i===2?'Katakana drill':'Hiragana drill',rows,html:()=>`
 <p>Say each sound aloud. Tap a character to check it, then try the question.</p>
 <select aria-label="Sound group" onchange="n5Sounds(+this.value)">${rows.map((row,j)=>'<option value="'+j+'">'+row.map(a=>a[0]).join('　')+'</option>').join('')}</select>
 <div id="sounds"></div>`}
}
function n5Sounds(j){
 const part=deck.slides[deck.index],row=part.rows[j]
 const [letter,key]=mix(row)[0],answers=mix(row.map(a=>a[1]))
 part.sound=[letter,[key,...answers.filter(x=>x!==key)],null,'Kana']
 document.querySelector('#sounds').innerHTML='<div class="soundGrid">'+row.map(([c,r])=>btn(c+'<em hidden>'+r+'</em>',"this.querySelector('em').hidden=false",'secondary')).join('')+'</div>'+
 '<p>Which sound is '+letter+'?</p><div class="soundGrid choices">'+answers.map((a,k)=>btn(a,'answerSound(this,'+j+')','secondary')).join('')+'</div><div role="status" id="soundResult"></div>'
}
function answerSound(button,j){
 const item=deck.slides[deck.index].sound
 const correct=item[1][0],ok=button.textContent===correct
 record(item,ok)
 document.querySelectorAll('.choices button').forEach(b=>b.disabled=true)
 document.querySelector('#soundResult').innerHTML='<p>'+(ok?'Correct! ':'Try again. ')+item[0]+' · '+correct+'</p>'+btn('Another sound','n5Sounds('+j+')','secondary')
}

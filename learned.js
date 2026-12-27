// Match course and dictionary entries by spelling and reading, including homographs.
function itemKey(t,a){
 return JSON.stringify([t,a[4],normalizeTerm(a[2])])
}
function courseItem(e){
 return [ruby(e.term),e.meaning,e.reading,[],plain(ruby(e.term))]
}
const courseItems=entries.map(courseItem)
if(!state.learned){
 state.learned={}
 for(const i of state.done)importLegacyLesson(i)
 save()
}
function importLegacyLesson(i){
 for(const [j,e] of entries.entries())if(e.i===i)state.learned[itemKey(0,courseItems[j])]=true
}
function isLearned(t,a){return !!state.learned[itemKey(t,a)]}
function learnedBank(t){
 const list=new Map()
 for(const n of levels)for(const a of library[n][t]){
  if(isLearned(t,a))list.set(itemKey(t,a),a)
 }
 if(t===0)for(const a of courseItems)if(isLearned(t,a)&&!list.has(itemKey(t,a)))list.set(itemKey(t,a),a)
 return [...list.values()]
}
function markButton(t,a,ref){
 const on=isLearned(t,a)
 if(t===0&&!on)return `<form class="writing" onsubmit="submitWord(event,${ref},'${ref}')">
 <label>Write the word or its kana reading
 <input name="word" lang="ja" autocomplete="off" autocapitalize="none" spellcheck="false" required
 oninput="checkWriting(this.form,${ref})" oncompositionend="checkWriting(this.form,${ref})"></label>
 <div role="status" class="writingHint">Use Japanese input.</div>
 <button class="primary mark" type="submit" disabled>Mark learned</button></form>`
 return `<button class="secondary mark" aria-pressed="${on}" onclick="toggleLearned(this,${t},${ref},'${ref}')">${on?'✓ Learned':'Mark learned'}</button>`
}
function checkWriting(form,item){
 const input=normalizeTerm(form.elements.word.value.trim())
 const correct=!!input && [item[4],item[2]].some(s=>normalizeTerm(s.trim())===input)
 form.querySelector('button').disabled=!correct
 form.querySelector('.writingHint').textContent=correct?'Correct! Ready to mark learned.':input?'Check the spelling and try again.':'Use Japanese input.'
 return correct
}
function submitWord(event,item,ref){
 event.preventDefault()
 const form=event.currentTarget
 if(!checkWriting(form,item))return
 state.learned[itemKey(0,item)]=true
 scheduleItem(itemKey(0,item),true)
 save()
 form.outerHTML=markButton(0,item,ref)
}
function toggleLearned(button,t,a,ref){
 const key=itemKey(t,a)
 if(state.learned[key])delete state.learned[key]
 else if(t===1)state.learned[key]=true
 scheduleItem(key,!!state.learned[key])
 save()
 button.outerHTML=markButton(t,a,ref)
 if(document.querySelector('#onlyLearned')?.checked)searchLibrary()
}
function learnedPractice(){
 const words=learnedBank(0),kanji=learnedBank(1)
 const type=state.practiceType||'both'
 show(`<small>Review · On this device</small><h1>Learned items only</h1>
 <p>${words.length} words · ${kanji.length} kanji</p>
 <div class="box"><label>Practice <select id="practiceType" onchange="state.practiceType=this.value;save();learnedPractice()">
 ${[['both','Words & kanji'],['words','Vocabulary'],['kanji','Kanji']].map(([v,label])=>`<option value="${v}" ${type===v?'selected':''}>${label}</option>`).join('')}</select></label>
 <p>Both questions and choices come from your learned items. If there’s only one possible answer, reveal it and check your recall.</p>
 ${(type!=='kanji'&&words.length)||(type!=='words'&&kanji.length)?btn('Start quiz →','startLearned()'):'Mark an item learned to begin.'}</div>
 <p>Open a word or kanji to mark it learned. Write each word or its kana reading before marking it learned.</p>
 <div class="tabs">${btn('Vocabulary','vocab()','secondary')}${btn('Kanji','browse(1,0)','secondary')}</div>
 ${btn('← Review','review()','secondary')}`,5)
}
function startLearned(){
 const banks=[learnedBank(0),learnedBank(1)]
 if(state.practiceType==='kanji')banks[0]=[]
 if(state.practiceType==='words')banks[1]=[]
 const items=mix(banks.flatMap((bank,t)=>bank.map(a=>[a,t]))).slice(0,10)
 if(!items.length)return learnedPractice()
 start(items.map(([a,t])=>[a[0],meaningChoices(a,mix(banks[t])),null,names[t],'Reading · '+a[2]]),6)
}
function meaningChoices(item,bank){
 const choices=[item[1]]
 const parts=s=>s.toLowerCase().split(/[,;] */)
 for(const other of bank){
  if(other[4]===item[4]||!other[1]||choices.some(a=>parts(a).some(s=>parts(other[1]).includes(s))))continue
  choices.push(other[1])
  if(choices.length===4)break
 }
 return choices
}
function revealRecall(){
 document.querySelector('#recall').innerHTML=ruby('<div class="box">'+options[0]+'</div><div class="tabs">'+btn('Missed it','choose(-1)','secondary')+btn('Got it','choose(0)')+'</div>')
}
function answerButtons(){
 if(options.length===1)return '<div id="recall">'+btn('Reveal answer','revealRecall()')+'</div>'
 return options.map((x,j)=>btn(x,'choose('+j+')','answer')).join('')+btn('Unsure','choose(-1)','secondary')
}

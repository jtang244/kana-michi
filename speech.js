let recognition,utterance
function stopAudio(){
 if(recognition){recognition.onresult=null;recognition.abort();recognition=null}
 if(utterance){utterance.onerror=null;window.speechSynthesis?.cancel();utterance=null}
}
function playJapanese(jp,button,rate=.87){
 stopAudio()
 if(!window.speechSynthesis){button.textContent='Audio unavailable';return}
 const voice=speechSynthesis.getVoices().find(v=>/^ja/i.test(v.lang))
 const s=utterance=new SpeechSynthesisUtterance(plain(ruby(jp)))
 s.lang='ja-JP';s.rate=rate
 if(voice)s.voice=voice
 s.onerror=()=>{if(button.isConnected)button.textContent='Japanese voice unavailable'}
 speechSynthesis.speak(s)
}
function audioCard(){
 const [jp,en]=deck.slides[deck.index].audio
 return `<p>Listen once for meaning. Listen again and repeat the sentence.</p>
 <div class="tabs">${btn('Play','playJapanese(deck.slides[deck.index].audio[0],this)')}${btn('Slow','playJapanese(deck.slides[deck.index].audio[0],this,.65)','secondary')}</div>
 <details><summary>Show transcript</summary><div class="illustration"><div class="jp" lang="ja">${jp}</div>${en}</div></details>
 ${speechControls()}`
}
function speechControls(){
 return '<p class="credit">Optional microphone practice uses browser recognition. Your browser may send audio to its speech service. Michi does not save recordings. The check compares words, not accent.</p>'+
 ((window.SpeechRecognition||window.webkitSpeechRecognition)?btn('Speak now','hearMe()','secondary'):'<em>Speech recognition is unavailable in this browser. Repeat aloud and compare with the playback.</em>')+'<p id="heard" role="status"></p>'
}
function hearMe(){
 stopAudio()
 const text=document.querySelector('#heard')
 const target=deck.slides[deck.index].audio[0]
 const clean=s=>normalizeTerm(s).replace(/[\s。、？！「」,.?!・…]/g,'')
 const expected=[plain(target),plain(target.replace(/<ruby[^>]*>.*?<rt>(.*?)<\/rt><\/ruby>/g,'$1'))].map(clean)
 const r=recognition=new (window.SpeechRecognition||window.webkitSpeechRecognition)()
 r.lang='ja-JP';r.maxAlternatives=3
 text.textContent='Listening…'
 r.onresult=e=>{
  const alternatives=Array.from(e.results[0],x=>x.transcript)
  const hit=alternatives.find(x=>expected.includes(clean(x)))
  text.textContent=(hit?'Words matched. ':'Compare with the transcript and try again. Different spellings can affect the match. ')+'Heard “'+(hit||alternatives[0])+'”'
 }
 r.onerror=()=>text.textContent='Could not recognize speech. Check microphone access or repeat along with playback.'
 r.onend=()=>{if(recognition===r)recognition=null;if(text.textContent==='Listening…')text.textContent='No speech detected. Try again.'}
 try{r.start()}catch{text.textContent='Speech recognition unavailable.'}
}
let listeningSet,listenIndex,listenScore
function lab(n=state.target||5){
 const bank=mix(library[n][2].flatMap(g=>g[3]))
 listeningSet=bank.slice(0,5).map((ex,i)=>[ex,mix([ex[1],bank[5+i*2][1],bank[6+i*2][1]])])
 listenScore=listenIndex=0
 listenRound(n)
}
function listenRound(n){
 if(listenIndex===5){
  state['audio'+n]=listenScore;save()
  return show('<small>N'+n+' · Listening</small><h1>'+listenScore+' / 5</h1><p>'+btn('New set','lab('+n+')')+' '+btn('Course','pathHome('+n+')','secondary')+'</p>',2)
 }
 const [[jp,en],choices]=listeningSet[listenIndex]
 deck={index:0,slides:[{audio:[jp,en]}]}
 show(`<div class="line"><h2>Listen & speak</h2><select aria-label="Listening level" onchange="lab(+this.value)">${levels.map(l=>'<option '+(n===l?'selected':'')+' value="'+l+'">N'+l+'</option>').join('')}</select></div>
 <small>N${n} · ${listenIndex+1} of 5</small><p>Listen for the closest meaning. Playback uses your device’s Japanese voice.</p>
 <div class="tabs">${btn('Play','playJapanese(deck.slides[0].audio[0],this)')}${btn('Slow','playJapanese(deck.slides[0].audio[0],this,.65)','secondary')}</div>
 <details><summary>Read instead</summary><div class="jp" lang="ja">${jp}</div></details>
 ${choices.map((c,i)=>btn(c,'listenAnswer('+n+','+i+')','answer')).join('')}<div id="response"></div>`,2)
}
function listenAnswer(n,i){
 const [[jp,en],choices]=listeningSet[listenIndex]
 const ok=choices[i]===en
 if(ok)listenScore++
 record([jp,[en,...choices.filter(x=>x!==en)],n,'Listening',en],ok)
 document.querySelectorAll('.answer').forEach((b,j)=>{b.disabled=true;b.classList.add(choices[j]===en?'good':j===i?'bad':'locked')})
 const feedback=document.querySelector('#response')
 feedback.innerHTML='<p>'+(ok?'Correct!':'Answer · '+en)+'</p><div class="jp">'+jp+'</div>'+speechControls()+btn('Continue →','listenIndex++;listenRound('+n+')')
 feedback.scrollIntoView({block:'nearest'})
}

let deck
function exampleSlide([rule,jp,en],i){
 return {label:i?'In context':'The pattern',html:`
 <p class="rule">${rule}</p>
 <div class="illustration"><div class="jp" lang="ja">${jp}</div>
 <details><summary>Check translation</summary>${en}</details></div>`}
}
function lesson(i,entry){
 unit=level(i)
 const {steps,check}=course[i]
 const slides=steps.map(exampleSlide)
 slides.splice(1,0,{label:'Quick check',check})
 slides.push({label:'Word practice',words:vocabulary[i]})
 deck={i,slides,title:lessons[i][0],section:'Lesson '+pad(i+1),index:0,word:0}
 if(entry)connectTopic(entry)
 slide(0)
}
function slide(index){
 const {slides,title,section,i}=deck
 if(index<0)return home()
 if(index===slides.length)return deck.advanced?patternQuiz(deck.n,i):deck.n5?n5Practice(i):practice(i)
 deck.index=index
 const part=slides[index],atEnd=index===slides.length-1
 const guided=!deck.quiz&&!index&&trail.find(e=>e.i===i&&e.n===(deck.advanced?deck.n:deck.n5?5:0))
 const dots=slides.map((s,k)=>'<span class="'+(k<=index?'filled':'')+'"></span>').join('')
 show(`<section class="deck">
 <div class="deckTop">${deck.select||btn('← Lessons','home()','')}<span>${section} · ${index+1} of ${slides.length}</span></div>
 <div class="segments">${dots}</div>
 <h1 class="${deck.advanced?'grammarHeading':''}">${deck.advanced&&(index===0||part.puzzle)?deck.chapter:title}</h1>
 ${deck.status?'<em>'+deck.status+'</em>':''}
 ${guided?btn('Tutor me · Learn through questions →','tutorStart('+guided.id+')','tutorLink'):''}
 <article><small>${part.label}</small><div id="slideBody">${typeof part.html==='function'?part.html():part.html||''}</div></article>
 <div class="controls">${index?btn('← Back','slide('+(index-1)+')','secondary'):'<span></span>'}
 ${btn(atEnd?(deck.action||'3-question quiz →'):'Next →',atEnd&&deck.quiz?deck.quiz:'slide('+(index+1)+')')}</div>
 ${deck.shortcut&&!index?btn(deck.action,deck.quiz,'secondary'):''}
 ${deck.quiz?credit:''}</section>`,deck.quiz?6:0)
 if(part.check)quickCheck(part)
 if(part.words)wordCard(deck.word)
 if(part.characters)characterCard(deck.char)
 if(!part.characters&&!part.words&&!part.check)lessonLinks(part)
 if(deck.advanced){pathLink(deck.n,i);if(!part.audio)n5Listen()}
 if(part.rows)n5Sounds(0)
 if(deck.n5){n5Route('n5-'+(i+1));n5Listen()}
 if(deck.concept)n5Route('learn-'+deck.concept.key)
 const heading=document.querySelector('.deck h1')
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
}
function quickCheck(part){
 const [prompt,a,b,why]=part.check
 part.order??=mix([a,b])
 const answered=part.choice!=null
 document.querySelector('#slideBody').innerHTML=ruby('<p class="rule">'+prompt+'</p>'+part.order.map((x,j)=>
 btn(x,'checkChoice('+j+')','answer'+(answered?(x===a?' good':x===part.choice?' bad':''):''))
 ).join('')+'<div role="status" class="why">'+(answered?'<b>'+(part.choice===a?'Correct. ':'Answer · '+a+'<br>')+'</b>'+why:'')+'</div>')
 document.querySelectorAll('.deck .answer').forEach(b=>b.disabled=answered)
 document.querySelector('.controls .primary').disabled=!answered
 lessonLinks(part)
}
function checkChoice(j){
 const part=deck.slides[deck.index]
 part.choice=part.order[j]
 quickCheck(part)
 document.querySelector('.controls .primary').focus()
}
function wordCard(n){
 closeDefinition()
 deck.word=n
 const list=deck.slides[deck.index].words
 const [term,en]=list[n]
 const ref=deck.advanced?'courseBanks['+deck.n+'][0]['+deck.i+']['+n+']':deck.n5?'n5Words['+deck.i+']['+n+']':'courseItems['+(deck.i*5+n)+']'
 document.querySelector('#slideBody').innerHTML=ruby(`
 <div class="wordFlip"><div lang="ja" class="jp">${term}</div><details><summary>Reveal meaning</summary>${en}</details>${markButton(0,(deck.n5||deck.advanced)?list[n]:courseItems[deck.i*5+n],ref)}</div>
 <div class="wordNav">${btn('‹','wordCard('+(n-1)+')','secondary')} Word ${n+1} of ${list.length} ${btn('›','wordCard('+(n+1)+')','secondary')}</div>`)
 const [prev,next]=document.querySelectorAll('.wordNav button')
 prev.disabled=n===0;next.disabled=n===list.length-1
 prev.setAttribute('aria-label','Previous word');next.setAttribute('aria-label','Next word')
 lessonLinks(deck.slides[deck.index])
}
function practice(i){
 const {steps,quiz}=course[i]
 const [prompt,correct,b,c,why]=quiz
 const [,jp,en]=steps.at(-1)
 const alternatives=[steps[0][2],...mix(course.filter((_,j)=>i!==j&&state.done.includes(j)).map(x=>x.steps[0][2]))]
 const choices=[...new Set([en,...alternatives])].slice(0,3)
 const [word,meaning]=words[i]
 start([[word,wordCheck(i,0)[1].slice(0,3),i,'Vocabulary',word+' · '+meaning],
 [prompt,[correct,b,c],i,'Grammar',why],
 [jp,choices,i,'Sentence meaning',steps.at(-1)[0]]],0)
}

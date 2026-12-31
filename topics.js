// Each number retains its original zero-based storage key. C is the original course.
// Blocks within a chapter set the teaching order, independent of exam levels.
const syllabus=`
#First conversations|Read the sounds, introduce yourself and ask your first questions.
Sounds and scripts|5:0,1,2
Meeting someone|5:3 C:0 5:4,5,9,11
Which one is yours?|5:6,7,8,10,27,29
#Getting around|Find a place, describe a route and read a timetable.
Locations and directions|5:12,13,14,15 C:1 5:16,17
Prices and quantities|5:18,19,36,56
Time and calendars|5:20,21,22,23,58 C:23
#Everyday life|Describe a routine, talk about yesterday and compare things.
Habits and past actions|5:24,25 C:2 5:28,54
Describing people and places|C:3 5:30,31,32,55
Likes and comparisons|5:33,34,35 4:69
#Making plans together|Ask for help, make invitations and agree on what to do.
Wants and invitations|5:37,38,39,40,57 4:89
Polite requests|5:42,43 C:4 4:96,97
Permission and signs|5:44 C:7 5:45,46,47 4:82,34
Giving and receiving|5:26 4:0,1,2,3 C:16 4:4
#Stories and memories|Put actions in order and tell a friend what happened.
What’s happening now?|5:48 C:6 4:10
First this, then that|5:49 C:5 5:50,51,52,59
Experiences and travel|5:53 C:10 4:74,64,65
Casual conversation|C:8 3:33,81,100
#Goals and changing habits|Talk about skills, intentions and progress.
What you can do|C:12 4:25,26,19,66 3:92
Choosing a plan|C:11 4:21,22,30,31,23,24
Purpose and preparation|4:8,9,41,46,47 3:14
Building a habit|4:48,49 C:17 3:10,11 4:93
Actions in motion|4:5,6,7,67,68 3:88,89,90,91
#Opinions and explanations|Give reasons, report another person’s words and express uncertainty.
Giving reasons|5:41 C:13 4:42,43,44,45,57 3:6,7
Thoughts and quotations|C:9 4:60,61,58,59,95 3:73
Describing a particular thing|C:14 4:83,90 3:75
Looks like, sounds like|4:13,14,15,16,17,94 3:21,72,74
How sure are you?|4:53,54,55,56 3:0,2,30,31,32
#Choices and consequences|Work through possibilities, advice and obligations.
What if?|C:15 4:36,35,37,38 3:69,70
Even if things change|4:39,40 3:62,71,46,98
Advice and regrets|4:84,85,86 3:8,9,68,93
Rules and instructions|4:32,33,75 3:3,5,12,13,95
Cause and effect|3:20,51,52,53,58,59,66
#People and relationships|Explain who acted, who benefited and how to speak respectfully.
Other people’s wishes|4:50,51,52 3:82,83
Passive and causative verbs|4:27 C:18 4:28 C:19 4:29,76
Respect and humility|C:20 4:77,79 C:21 4:78,80,81
Roles and viewpoints|3:18,19,43,44,47,49,50
#Time and change|Describe duration, interruptions, gradual change and sudden events.
Intervals and deadlines|4:11,12,20,73,92 3:54,55,79,80
When things happen|3:34,35,36,56,57,60,61,97
Trends and stages|3:16,67 2:1,49,55,56,57,66
Turning points|2:10,42,44,46,98,99 1:2,62,89
Events over time|1:0,1,6,13,22,34,38,92,93,94,95
#Nuance in conversation|Talk about degree, make comparisons and soften generalizations.
Numbers and limits|4:18,62,63,70,71,72,91
Listing and emphasizing|4:87,88 3:22,23,24,40,42,96
Exceptions and assumptions|C:22 3:1,63,4 2:105,106,107
Resemblance and tendencies|3:25,26,27,28,29,84,85,86,87
Comparing degrees|3:37,38,39,48,94 2:12,67,101
Unexpected contrasts|3:17,45,76,77,78 2:3,19,29,53,54
#Feelings and reactions|Recognize the speaker’s attitude, intensity and expectations.
Strong feelings|3:64,65 2:15,22,23,24,31,63
Possibility and risk|3:15 2:13,59,79,102,115,116 1:120,122
Frustration and outcomes|2:17,18,30,48,104 1:23,30,31,108
Praise and criticism|2:25,117,118 1:10,24,50,65,104,115,116
Intensity and emotion|1:7,14,21,25,26,49,75,99,119
#Work and formal writing|Understand announcements, reports and workplace expectations.
Notices and occasions|2:0,41,76,83,84,87,88,89
Responding to circumstances|2:2,6,43,75,78,86 1:44,66,69
Evidence and sources|2:4,9,27,33,93,114 1:117,121
Topics and scope|2:5,8,92,94,95,96,100
Permission, duty and standards|1:37,40,42,43,80,82,103
Formal reasons and goals|1:11,28,45,90,98,100,105,107
#Arguments and qualifications|Follow a claim, identify a condition and spot exceptions.
Framing an argument|2:37,38,39,40,51,52,97,109 1:106
Adding to a point|2:7,32,47,50,103,120 1:72,76,87
Conditions and prerequisites|3:41 2:20,21,28,62,65,72,73,122
Limits and exclusions|2:11,68,69,70,71,74,85,90
Concessions and objections|2:45,77,82,108,113,119 1:48,51,111
Necessity and alternatives|2:14,16,60,61,110,121 1:15,20,33
Commitment and conviction|2:34,35,36,58,64,80,81,111,112
#Advanced expression|Read literary turns of phrase, subtle judgments and emphatic prose.
Critical conditions|1:5,9,12,16,17,58,59,79
No matter what|1:18,19,39,55,56,60,61,110,118
Emphatic comparisons|1:3,35,36,46,73,74,77,91,109
Character and appearance|1:4,27,57,85,86,113,114
Subtle attitudes|1:41,47,52,53,54,64,88
Possibility and worth|1:32,67,68,70,71,81,83,84
Manner and emphasis|3:99 2:26,91 1:8,29,63,78,96,97,101,102,112
`.trim()

const topics=[],trail=[]
for(const line of syllabus.split('\n')){
 const [title,body]=line.split('|')
 if(title.startsWith('#')){
  topics.push({title:title.slice(1),goal:body,chapters:[],items:[]})
  continue
 }
 const topic=topics.at(-1),chapter={title,items:[]}
 topic.chapters.push(chapter)
 for(const block of body.split(' ')){
  const [source,indices]=block.split(':')
  for(const index of indices.split(',')){
   const entry={id:trail.length,key:source+'-'+index,n:source==='C'?0:+source,i:+index,
    topic:topics.length-1,chapter:topic.chapters.length-1}
   trail.push(entry)
   topic.items.push(entry)
   chapter.items.push(entry)
  }
 }
}
const covered=e=>(e.n?progress(e.n):state).done.includes(e.i)
const remaining=e=>!covered(e)
const tally=items=>items.filter(covered).length
const entryName=e=>e.n?conceptName(e.n,e.i):lessons[e.i][0]
const entryNote=e=>!e.n?lessons[e.i][1]:e.n===5?'':library[e.n][2][e.i][1]
const chapterOf=e=>topics[e.topic].chapters[e.chapter]
const openAction=e=>'openConcept('+e.id+')'
function resumeEntry(){
 const saved=trail.find(e=>e.key===state.topicCursor)
 if(saved)return saved
 for(const [n,i] of state.placement?.gaps||[]){
  const gap=trail.find(e=>e.n===n&&e.i===i&&remaining(e))
  if(gap)return gap
 }
 return trail.find(e=>!e.n&&e.i===state.next&&remaining(e))||trail.find(remaining)||trail[0]
}
function home(){
 const e=resumeEntry(),topic=topics[e.topic]
 show(`${progressPanel()}<section class="hero">${document.querySelector('#scene').innerHTML}
 <small>Topic ${pad(e.topic+1)} / ${chapterOf(e).title}</small>
 <h1>${topic.title}</h1><p>${topic.goal}</p>
 ${btn((state.topicCursor?'Continue':'Start')+' lesson →',openAction(e))}
 ${btn('See topic','topicHome('+e.topic+','+e.chapter+')','seeTopic')}</section>
 <div class="columns"><section class="catalog"><h2>Learn by topic</h2>
 <input type="search" aria-label="Search all lessons" placeholder="Search topics, words or grammar" oninput="lessonList(this.value)">
 <div id="list"></div></section><aside><h2>Practice</h2>${tutorBanner()}${dailyBanner()}${dueBanner()}
 ${btn('Learned items only <i>→</i>','learnedPractice()','row')}
 <br><h2>Kana practice</h2>${['Hiragana','Katakana'].map((x,j)=>btn('<b lang="ja">'+['あ','ア'][j]+'</b><span>'+x+'<em>Chart & drills</em></span><i>→</i>','kana('+j+')','tile')).join('')}</aside></div>`,0,true)
 lessonList('')
}
function entryRow(e,search=false,match=''){
 const note=search?topics[e.topic].title+' · '+chapterOf(e).title+match:entryNote(e)
 return btn(`<span class="num">${covered(e)?'✓':pad(chapterOf(e).items.indexOf(e)+1)}</span>
 <span>${entryName(e)}${note?'<em>'+note+'</em>':''}${e.n?placementLabel(e.n,e.i):''}</span><i>→</i>`,openAction(e),'row lessonEntry')
}
function searchText(value){
 const text=ruby(value)
 const strip=s=>s.replace(/<[^>]*>/g,'')
 return normalizeTerm(strip(text.replace(/<rt>.*?<\/rt>/g,''))+' '+strip(text.replace(/<ruby[^>]*>[^<]*<rt>/g,'')))
}
function searchLesson(e,q){
 e.search??=searchText([topics[e.topic].title,chapterOf(e).title,entryName(e),entryNote(e),
  e.n===5?n5Content[e.i][2]:e.n?library[e.n][2][e.i][2]:''].join(' '))
 if(e.search.includes(q))return entryRow(e,true)
 const words=e.n?getBanks(e.n)[0][e.i]:vocabulary[e.i]
 e.wordIndex??=words.map(([jp,en])=>searchText(jp+' '+en))
 const j=e.wordIndex.findIndex(w=>w.includes(q))
 return j<0?'':entryRow(e,true,'<br>'+words[j][0]+' · '+words[j][1])
}
function lessonList(value){
 const q=normalizeTerm(value.trim())
 const items=q?trail.map(e=>searchLesson(e,q)).filter(Boolean):[]
 document.querySelector('#list').innerHTML=ruby(q?
  '<em>'+items.length+' matching lessons</em>'+items.join(''):
  topics.map((t,j)=>btn(`<span class="num">${pad(j+1)}</span><span>${t.title}<em>${t.goal}</em></span>
  <span class="count">${tally(t.items)} / ${t.items.length}</span><i>→</i>`,'topicHome('+j+')','row')).join(''))
}
function topicHome(j,c){
 const t=topics[j],resume=resumeEntry()
 const focus=c??(resume.topic===j?resume:t.items.find(remaining))?.chapter??0
 const done=tally(t.items)
 show(`<div class="deckTop">${btn('← All topics','home()','')}<span>Topic ${pad(j+1)}</span></div>
 <h1>${t.title}</h1><p>${t.goal}</p>${track(done,t.items.length)}
 <em>${done} of ${t.items.length} lessons complete</em>
 ${t.chapters.map((ch,k)=>`<details class="n5unit" ${k===focus?'open':''}>
 <summary>${ch.title}<em>${tally(ch.items)} / ${ch.items.length} complete</em></summary>
 ${btn('Tutor me · '+ch.title+' →','tutorStart('+ch.items[0].id+')','tutorLink')}${ch.items.map(e=>entryRow(e)).join('')}</details>`).join('')}`)
 n5Route('topic-'+(j+1))
}
function openConcept(id){
 const e=trail[id]
 state.topicCursor=e.key
 save()
 if(!e.n)lesson(e.i,e)
 else if(e.n===5)n5Lesson(e.i,e)
 else openPattern(e.n,e.i,e)
}
function connectTopic(e){
 deck.concept=e
 deck.select=btn('← Topic','topicHome('+e.topic+','+e.chapter+')','')
 deck.chapter=chapterOf(e).title
 deck.section='Lesson '+pad(chapterOf(e).items.indexOf(e)+1)
}
function topicResult(n,i,score){
 const e=deck?.concept
 if(!e||e.n!==n||e.i!==i)return false
 const back=btn('Back to topic','topicHome('+e.topic+','+e.chapter+')','secondary')
 if(miss.length){
  show('<small>Lesson review</small><h1>'+score+'</h1><p>Try the missed questions again to finish this lesson.</p>'+
   btn('Retry missed','start(miss,'+mode+')')+' '+btn('Read again',openAction(e),'secondary'))
 }else{
  const next=trail.slice(e.id+1).find(remaining)||trail.find(remaining)
  state.topicCursor=next?.key
  save()
  show('<small>Lesson complete · '+score+'</small><h1>'+entryName(e)+' ✓</h1>'+progressPanel()+
   (next?'<p>Up next · '+topics[next.topic].title+'</p><h2>'+entryName(next)+'</h2><br>'+btn('Next lesson →',openAction(next)):'<p>All lessons complete.</p>')+' '+back)
 }
 return true
}

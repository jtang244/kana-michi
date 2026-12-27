// Prefer the meaning of an inflected expression as it occurs in a lesson.
const lessonGlosses=new Map(`
私 I, me
は Marks the topic. Pronounced wa.
学生 student
です polite ending meaning “is”, “am” or “are”
か Marks a question.
学校 school
に Marks a destination, time, location or recipient.
行きます go, will go
図書館 library
で Marks where an action happens.
本 book
を Marks the direct object. Pronounced o.
読みます read, will read
八時 eight o’clock
昨日 yesterday
映画 movie
見ました saw, watched
行きませんでした didn’t go
広い spacious, wide
庭 garden
きれい beautiful, clean
な Connects a な adjective to a noun.
この this
ここ here
見て look, see (て-form)
ください please do the preceding action
少し a little, a moment
待って wait (て-form)
読んで read (て-form)
名前 name
書いて write (て-form)
明日 tomorrow
来て come (て-form)
朝ご飯 breakfast
食べて eat (て-form)
出かけました went out
から after a て-form, “after doing”. After a reason, “because”.
席 seat
座りました sat down
今 now
音楽 music
聞いて listen (て-form)
います describes an ongoing action or state after a て-form. Also means “to be present”.
窓 window
が Marks the subject or the focus of an ability or preference.
開いて open (て-form)
京都 Kyoto
住んで live, reside (て-form)
写真 photograph
撮って take a picture (て-form)
もいい may, be allowed to
泳いで swim (て-form)
はいけません must not, is prohibited after a て-form
夜 night, evening
コーヒー coffee
飲まない don’t drink
今日 today
何も nothing, with a negative verb
買わない don’t buy, won’t buy
朝 morning
パン bread
食べない don’t eat
友達 friend
来ない isn’t coming
店 shop
安い inexpensive
と Marks a quotation or thought.
思います think, believe
雨 rain
だ plain form of “is”
田中 Tanaka, a family name
さん polite title after a name
も also, too
来る to come
去年 last year
行った went
ことがあります have done something before, after a past verb
納豆 natto, fermented soybeans
食べた ate
ことがありません have never done something, after a past verb
週末 weekend
山 mountain
登る to climb
つもり intention, plan
日曜日 Sunday
出かけない won’t go out
日本語 Japanese language
話せる can speak
生 raw, uncooked
の Links a description or possessor to a noun.
魚 fish
食べられます can eat
来られます can come
忙しい busy
行けません cannot go
ので because, since
静か quiet
なので because it is
勉強します study, will study
買った bought
これ this one
書いた wrote
読む to read
選びました chose
降ったら if it rains
家 home, house
駅 station
着いたら when or if someone arrives
電話します will call
姉 my older sister
手伝って help (て-form)
くれました did something for me or someone close to me
もらいました received someone’s help or a favor
毎朝 every morning
歩く to walk
ようになりました came to do something, acquired a habit or ability
漢字 kanji, Chinese characters used in Japanese
読める can read
毎日 every day
日記 diary
書く to write
ようにしています make a point of doing something
先生 teacher
呼ばれた was called
弟 my younger brother
ケーキ cake
食べられた was eaten, here to the speaker’s annoyance
読ませた had someone read
母 my mother
子供 child
野菜 vegetables
食べさせた had someone eat
自分で by oneself
選ばせて let someone choose (て-form)
もう already
お帰りになりました went home (respectful)
いらっしゃいます is present, comes or goes (respectful)
さとう Sato, a family name
申します say or be called (humble)
研究室 professor’s office, research lab
伺います visit (humble)
荷物 bags, luggage
お持ちします will carry (humble)
いつも always
行く to go
わけではない it isn’t necessarily the case that…
嫌い dislike
わけではありません it isn’t necessarily the case that… (polite)
金曜日 Friday
までに by a deadline
申し込んで apply, sign up (て-form)
まで until, up to
働きます work, will work
ただし however, introducing an exception
木曜日 Thursday
`.trim().split('\n').map(line=>[line.slice(0,line.indexOf(' ')),line.slice(line.indexOf(' ')+1)]))

const dictionary=new Map()
for(const n of levels)for(const [,meaning,reading,,word] of library[n][0]){
 if(!dictionary.has(word))dictionary.set(word,new Map())
 dictionary.get(word).set(normalizeTerm(reading),meaning)
}
function lookup(word,reading,courseText){
 const senses=dictionary.get(word)
 const match=senses?.get(normalizeTerm(reading))
 if(courseText&&lessonGlosses.has(word))return lessonGlosses.get(word)
 if(match)return match
 if(lessonGlosses.has(word))return lessonGlosses.get(word)
 if(senses?.size===1&&reading===word)return senses.values().next().value
}
function defineWord(content,meaning){
 const el=document.createElement('span')
 el.className='lookup'
 el.lang='ja'
 el.tabIndex=0
 el.setAttribute('role','button')
 el.setAttribute('aria-expanded','false')
 el.append(content)
 el.addEventListener('click',e=>showDefinition(el,meaning,e.clientX,e.clientY))
 el.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}
 })
 return el
}
// Keep each ruby and reading together while matching across kana and kanji.
function annotateWords(region,courseText){
 const output=document.createDocumentFragment()
 let units=[]
 function flush(){
  for(let i=0;i<units.length;){
   let word='',reading='',end=i,meaning,preferred=false
   for(let j=i;j<Math.min(i+16,units.length);j++){
    word+=units[j][0]
    reading+=units[j][1]
    const hit=lookup(word,reading,courseText)
    const exact=courseText&&lessonGlosses.has(word)
    if(hit&&(!preferred||exact)){end=j+1;meaning=hit;preferred=exact}
   }
   if(!meaning){output.append(units[i++][2]);continue}
   const nodes=document.createDocumentFragment()
   while(i<end)nodes.append(units[i++][2])
   output.append(defineWord(nodes,meaning))
  }
  units=[]
 }
 for(const node of [...region.childNodes]){
  if(node.nodeName==='RUBY')units.push([plain(node.outerHTML),node.querySelector('rt').textContent,node])
  else if(node.nodeType===3){
   for(const c of node.data){
    if(/[ぁ-んァ-ヶー々一-龯]/.test(c))units.push([c,c,c])
    else{flush();output.append(c)}
   }
  }else{flush();output.append(node)}
 }
 flush()
 region.replaceChildren(output)
}
function linkTerm(el,meaning){
 const contents=document.createDocumentFragment()
 contents.append(...el.childNodes)
 el.append(defineWord(contents,meaning))
}
function lessonLinks(part){
 const body=document.querySelector('#slideBody')
 if(part.kanji)linkTerm(body.querySelector('.jp'),part.kanji[1])
 if(part.words)return linkTerm(body.querySelector('.jp'),part.words[deck.word][1])
 if(deck.advanced&&deck.index===0)linkTerm(body.querySelector('.jp'),library[deck.n][2][deck.i][1])
 if(deck.quiz&&deck.index===0)linkTerm(body.querySelector('.jp'),library[deck.n][2][deck.day%library[deck.n][2].length][1])
 if(deck.quiz&&deck.index>=3)linkTerm(body.querySelector('.jp'),dailyItems[deck.index-3][1])
 for(const el of body.querySelectorAll('.illustration div[lang=ja],.sample div[lang=ja],.rule,.why')){
  if(deck.quiz&&deck.index===2)continue
  annotateWords(el,!deck.quiz)
 }
 if(body.querySelector('.lookup')&&!deck.index){
  const note=document.createElement('em')
  note.className='lookupHint'
  note.textContent='Tap a dotted word for its meaning.'
  body.append(note)
 }
}
let popup,anchor
function closeDefinition(){
 popup?.remove()
 anchor?.setAttribute('aria-expanded','false')
 anchor?.removeAttribute('aria-describedby')
 popup=anchor=null
}
function showDefinition(el,meaning,x,y){
 const same=anchor===el&&popup?.isConnected
 closeDefinition()
 if(same)return
 anchor=el
 popup=document.createElement('div')
 popup.className='definition'
 popup.id='wordDefinition'
 popup.setAttribute('role','tooltip')
 const text=document.createElement('div')
 text.innerHTML=meaning
 popup.textContent=text.textContent
 el.setAttribute('aria-expanded','true')
 el.setAttribute('aria-describedby',popup.id)
 el.closest('.deck').append(popup)
 const rect=[...el.getClientRects()].find(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)||el.getBoundingClientRect()
 const w=popup.offsetWidth,h=popup.offsetHeight
 popup.style.left=Math.max(10,Math.min(innerWidth-w-10,rect.left+(rect.width-w)/2))+'px'
 popup.style.top=Math.max(8,rect.top-h>16?rect.top-h-10:Math.min(innerHeight-h-8,rect.bottom+10))+'px'
}
document.addEventListener('pointerdown',e=>{
 if(popup&&!popup.contains(e.target)&&!anchor.contains(e.target))closeDefinition()
})
document.addEventListener('keydown',e=>{
 if(popup&&(e.key==='Escape'||e.key==='Tab'))closeDefinition()
})
window.addEventListener('scroll',closeDefinition)
window.addEventListener('resize',closeDefinition)

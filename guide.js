const levels=[5,4,3,2,1], names=['Vocabulary','Kanji','Grammar','Sentence meaning','Reading','Kana','Listening']
const focus={
5:'Read daily schedules, prices and short messages. Start with kana, particles and polite verb endings.',
4:'Follow everyday conversations in writing. Study plain forms, requests, permission and reasons.',
3:'Connect clauses in longer texts. Practice conditions, viewpoint and the difference between reported facts and opinions.',
2:'Read articles and workplace messages. Identify exceptions, implied requests and contrasts between similar expressions.',
1:'Read abstract arguments and formal prose. Track the author’s position, concessions and changes in tone.'}
const credit='<p class="credit">Unofficial study levels · Adapted from <a href="https://github.com/evanclan/OpenJLPT">OpenJLPT</a> under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="NOTICE.md">Sources & credits</a></p>'
function guide(n=state.target||5){
 const data=library[n]
 show(`<small>Japanese Language Proficiency Test</small><h1>JLPT study guide</h1>
 <div class="tabs">${levels.map(l=>btn('N'+l,'guide('+l+')',l===n?'primary':'secondary')).join('')}</div>
 <h2>N${n} · ${['','Advanced','Upper intermediate','Intermediate','Elementary','Foundations'][n]}</h2><p>${focus[n]}</p>
 ${pathBanner(n)}
 ${data.map((items,t)=>btn('<span>'+names[t]+'<em>'+items.length.toLocaleString()+' entries</em></span><i>→</i>','browse('+t+','+n+')','row')).join('')}
 <div class="box"><h3>N${n} practice exam</h3><p>30 questions · Vocabulary, kanji, grammar and reading. Review missed items after submitting.</p>
 ${btn('Start N'+n+' exam →','newTest('+n+')')} ${btn('Timed exam','mockIntro('+n+')','secondary')}
 ${state['last'+n]?'<em>Last score · '+state['last'+n]+'</em>':''}</div>
 <h3>Study routine</h3><p>Learn ten words and five kanji. Choose two grammar patterns and write your own examples. Take a practice exam, then revisit missed questions in Review.</p>
 <p>For listening practice, choose N${n} on the <a href="https://www.jlpt.jp/e/samples/sampleindex.html">official JLPT sample questions page</a>. These written quizzes use raw scores and do not predict an official result.</p>${credit}`,4)
}
const plain=s=>s.replace(/<rt>.*?<\/rt>/g,'').replace(/<[^>]*>/g,'')
function example([jp,en,id]){
 return '<div class="sample"><div lang="ja">'+jp+'</div>'+en+(id?' <a href="https://tatoeba.org/sentences/show/'+id+'">Tatoeba ↗</a>':'')+'</div>'
}
let catalog=[],kind=0
function vocab(){browse(0,0)}
function browse(t,n){
 kind=t
 show(`<section class="dictionary"><small>JLPT · Study reference</small><div class="line"><h1>${names[t]}</h1>${btn('Study guide','guide('+(n||5)+')','secondary')}</div>
 <div class="tools"><input type="search" id="query" placeholder="Japanese, kana or English" aria-label="Search" oninput="searchLibrary()">
 <select id="band" aria-label="Level or lesson" onchange="searchLibrary()"><option value="0">All levels</option>${levels.map(l=>'<option value="'+l+'" '+(n===l?'selected':'')+'>N'+l+'</option>').join('')}
 ${t?'':'<option value="course">Course vocabulary</option>'+lessons.map(([name],i)=>'<option value="L'+i+'">'+pad(i+1)+' · '+name+'</option>').join('')}</select>
 <select id="order" aria-label="Order" onchange="searchLibrary()"><option value="">Study order</option>${t===2?'':'<option value="kana">あ → ん</option>'}<option value="en">English A–Z</option></select></div>
 ${t===2?'':`<div class="line"><label class="learnFilter"><input id="onlyLearned" type="checkbox" onchange="searchLibrary()"> Learned items only</label>${btn('Quiz learned items','learnedPractice()','secondary')}</div>`}
 <div class="line"><em id="total" role="status"></em>${btn('Clear filters','browse('+t+',0)','')}</div>
 <div id="items"></div><div id="paging" class="line"></div>${credit}</section>`,t?4:3,true)
 searchLibrary()
}
function searchLibrary(){
 const q=normalizeTerm(document.querySelector('#query').value.trim()),band=document.querySelector('#band').value,order=document.querySelector('#order').value
 catalog=[]
 for(const n of levels)if(+band===n||band==='0')for(const a of library[n][kind]){
  if(!q||normalizeTerm(a[4]+' '+a[2]+' '+a[1]+' '+(kind===2?a[0].replace(/<[^>]*>/g,''):'')).includes(q))catalog.push([n,a])
 }
 if(!kind&&(!Number(band)||band==='0'))for(const e of entries){
  if((band==='0'||band==='course'||band==='L'+e.i)&&e.index.includes(q)){
   const w=plain(ruby(e.term)),match=band==='0'&&catalog.find(([,a])=>a[4]===w&&a[2]===e.reading)
   if(match)match[2]=e.i
   else catalog.push([0,[ruby(e.term),e.meaning,e.reading,[],w],e.i])
  }
 }
 if(document.querySelector('#onlyLearned')?.checked)catalog=catalog.filter(([,a])=>isLearned(kind,a))
 if(order)catalog.sort(([,a],[,b])=>order==='kana'?a[2].localeCompare(b[2],'ja'):a[1].localeCompare(b[1],'en'))
 pageWords(0)
}
function pageWords(p){
 const offset=p*40
 document.querySelector('#total').textContent=catalog.length?(offset+1)+'–'+Math.min(offset+40,catalog.length)+' of '+catalog.length.toLocaleString():'No matches'
 document.querySelector('#items').innerHTML=catalog.slice(offset,offset+40).map(([n,[term,m,r,examples,w,extra],i],j)=>{
  const more=kind===1?'On · '+(r.split(' ')[0]||'—')+'<br>Kun · '+(r.split(' ')[1]||'—')+'<br>'+extra+' strokes':(extra||'')+examples.map(example).join('')
  const mark=kind===2?'':markButton(kind,catalog[offset+j][1],'catalog['+(offset+j)+'][1]')
  const row='<span class="entry"><span class="jp" lang="ja">'+term+'</span><span>'+m+'</span><b>'+(n?'N'+n:'Course')+(mark||more||i!=null?' ＋':'')+'</b></span>'
  return !mark&&!more&&i==null?row:'<details><summary>'+row+'</summary><div class="extra">'+mark+more+(i!=null?btn('Lesson '+pad(i+1)+' →','lesson('+i+')','secondary'):'')+'</div></details>'
 }).join('')
 document.querySelector('#paging').innerHTML=(p?btn('← Previous','pageWords('+(p-1)+')','secondary'):'')+(offset+40<catalog.length?btn('Next →','pageWords('+(p+1)+')','secondary'):'')
 scrollTo(0,0)
}
const passages=`
5|今日[きょう]は母[はは]と店[みせ]に行[い]きます。|だれと行[い]きますか。|母[はは]|父[ちち]|友達[ともだち]|先生[せんせい]|と marks the person accompanying the speaker.
4|宿題[しゅくだい]が終[お]わってから、友達[ともだち]と遊[あそ]びます。|先[さき]に何[なに]をしますか。|宿題[しゅくだい]|買[か]い物[もの]|食事[しょくじ]|散歩[さんぽ]|てから places homework before meeting friends.
3|本日[ほんじつ]は工事[こうじ]のため、正面[しょうめん]の入口[いりぐち]は使[つか]えません。裏口[うらぐち]からお入[はい]りください。|どこから入[はい]りますか。|裏口[うらぐち]|正面[しょうめん]|窓[まど]|屋上[おくじょう]|Construction closes the main entrance. Use the back entrance.
2|事前[じぜん]に連絡[れんらく]がない限[かぎ]り、欠席者[けっせきしゃ]への返金[へんきん]はできません。|返金[へんきん]に必要[ひつよう]なのは？|前[まえ]もって知[し]らせること|当日[とうじつ]の出席[しゅっせき]|追加料金[ついかりょうきん]|後日[ごじつ]の連絡[れんらく]|Advance notice is necessary for a refund.
1|沈黙[ちんもく]を同意[どうい]とみなすのは早計[そうけい]だ。異論[いろん]を口[くち]にしにくい場[ば]もある。|筆者[ひっしゃ]の考[かんが]えは？|発言[はつげん]の背景[はいけい]も考慮[こうりょ]すべきだ|沈黙[ちんもく]は賛成[さんせい]だ|異論[いろん]は不要[ふよう]だ|議論[ぎろん]を避[さ]けるべきだ|The social setting may make disagreement difficult to express.
5|パンは一[ひと]つ百円[ひゃくえん]です。二[ふた]つ買[か]います。|いくらですか。|二百円[にひゃくえん]|百円[ひゃくえん]|三百円[さんびゃくえん]|四百円[よんひゃくえん]|Two at 100 yen each cost 200 yen.
5|月曜日[げつようび]は休[やす]みです。火曜日[かようび]から学校[がっこう]です。|いつから学校[がっこう]ですか。|火曜日[かようび]|月曜日[げつようび]|土曜日[どようび]|金曜日[きんようび]|から marks the starting day.
5|りんごはあります。みかんはありません。|何[なに]がありますか。|りんご|みかん|バナナ|ぶどう|ありません negates the second fruit.
4|バスに乗[の]りたかったですが、もうなかったので歩[ある]きました。|どうやって帰[かえ]りましたか。|歩[ある]いて|バスで|車[くるま]で|電車[でんしゃ]で|The bus was the plan. Walking was the actual trip.
4|雨[あめ]なら家[いえ]で本[ほん]を読[よ]みます。晴[は]れたら海[うみ]に行[い]きます。|雨[あめ]の日[ひ]は何[なに]をしますか。|読書[どくしょ]|水泳[すいえい]|買[か]い物[もの]|散歩[さんぽ]|なら introduces the rainy-day plan.
4|田中[たなか]さんが私[わたし]に傘[かさ]を貸[か]してくれました。|だれが傘[かさ]を借[か]りましたか。|私[わたし]|田中[たなか]さん|先生[せんせい]|母[はは]|The speaker received the loan.
3|会議[かいぎ]は三時[さんじ]からですが、資料[しりょう]の準備[じゅんび]のため、担当者[たんとうしゃ]は三十分前[さんじゅっぷんまえ]に来[き]てください。|担当者[たんとうしゃ]は何時[なんじ]に来[き]ますか。|二時半[にじはん]|三時[さんじ]|三時半[さんじはん]|二時[にじ]|Staff arrive half an hour before three.
3|注文[ちゅうもん]は電話[でんわ]でもできます。ただし、変更[へんこう]はメールでお願[ねが]いします。|注文[ちゅうもん]を変[か]えたいときは？|メールする|電話[でんわ]する|店[みせ]に行[い]く|手紙[てがみ]を送[おく]る|ただし introduces an exception for changes.
3|最近[さいきん]は健康[けんこう]のため、駅[えき]まで自転車[じてんしゃ]で行[い]く代[か]わりに歩[ある]いている。|以前[いぜん]は何[なに]を使[つか]っていたか。|自転車[じてんしゃ]|バス|タクシー|車[くるま]|The action before 代[か]わりに is the one replaced.
2|参加費[さんかひ]は無料[むりょう]だが、教材費[きょうざいひ]は各自[かくじ]の負担[ふたん]となる。|参加者[さんかしゃ]が払[はら]うのは？|教材費[きょうざいひ]|参加費[さんかひ]|両方[りょうほう]|どちらも払[はら]わない|The contrast separates the free event from paid materials.
2|予約[よやく]の有無[うむ]にかかわらず、受付[うけつけ]で身分証[みぶんしょう]を提示[ていじ]すること。|提示[ていじ]するのはだれか。|全員[ぜんいん]|予約者[よやくしゃ]のみ|初回[しょかい]のみ|希望者[きぼうしゃ]のみ|Regardless of reservation status, everyone must show ID.
2|価格[かかく]を下[さ]げたものの、売上[うりあげ]は伸[の]びなかった。|予想[よそう]に反[はん]したのは？|売上[うりあげ]が増[ふ]えないこと|値上[ねあ]げ|完売[かんばい]|品質[ひんしつ]の低下[ていか]|ものの sets up an unexpected result.
1|効率[こうりつ]を追求[ついきゅう]するあまり、試行錯誤[しこうさくご]の余地[よち]が失[うしな]われては本末転倒[ほんまつてんとう]だ。|何[なに]を危惧[きぐ]しているか。|実験[じっけん]の機会[きかい]の減少[げんしょう]|費用[ひよう]の増加[ぞうか]|人手不足[ひとでぶそく]|作業[さぎょう]の遅延[ちえん]|The author fears that optimizing efficiency leaves no room to experiment.
1|前例[ぜんれい]がないことをもって、提案[ていあん]を退[しりぞ]ける理由[りゆう]とするには当[あ]たらない。|筆者[ひっしゃ]の主張[しゅちょう]は？|前例[ぜんれい]だけで判断[はんだん]すべきでない|必[かなら]ず採用[さいよう]すべきだ|前例[ぜんれい]は不可欠[ふかけつ]だ|提案[ていあん]は無意味[むいみ]だ|Lack of precedent alone does not justify rejection.
1|数字[すうじ]は客観的[きゃっかんてき]に見[み]える。とはいえ、何[なに]を測[はか]るかは人[ひと]が選[えら]ぶ。|筆者[ひっしゃ]が示唆[しさ]するのは？|指標[しひょう]に主観[しゅかん]が入[はい]る|測定[そくてい]は不要[ふよう]だ|数字[すうじ]は常[つね]に正確[せいかく]だ|選択[せんたく]は不可能[ふかのう]だ|Choosing what to measure introduces subjectivity.
`.trim().split('\n').map(s=>s.split('|'))
function exam(){
 show('<div class="line">'+btn(timed?'Resume timed exam':'Full-length exam',timed?'mockPage()':'mockIntro()','secondary')+btn('Listen & speak','lab()','secondary')+'</div><small>Placement exam</small><h1>Find your starting point</h1><p>60 questions across N5–N1. Each level includes 11 written questions. Five kana questions are scored separately.</p><p>A fresh attempt avoids prompts from the previous placement. Progress saves here after each answer. Aim for 75% per level.</p>'+
 (state.paper?btn('Resume · '+(state.paper.pos+1)+' / 60','resumeTest()')+' ':'')+btn(state.paper?'New attempt':'Begin exam →','newTest(0)',state.paper?'secondary':'primary')+
 (state.draft?'<p>'+btn('Finish previous course exam','placement(true)','secondary')+'</p>':'')+
 (state.last0?'<p>Last placement · '+state.last0+'</p>':'')+'<br><br><h3>Practice by level</h3><p>30 written questions per test</p><div class="tabs">'+levels.map(n=>btn('N'+n,'newTest('+n+')','secondary')).join('')+'</div>',2)
}
let testLevel=0
function resumeTest(){
 const p=state.paper
 testLevel=0;mode=3;queue=p.queue;pos=p.pos;miss=p.errors.map(i=>queue[i]);ask()
}
function newTest(n){
 testLevel=n
 const prev=new Set(state['prev'+n]||[]),q=[],seen=new Set()
 if(!n){
  const all=chars.flatMap((x,i)=>[x,Array.from(x,c=>String.fromCharCode(c.charCodeAt(0)+96)).join('')].map(c=>[c,sounds[i]]))
  for(const [c,s] of mix(all.filter(([c])=>!prev.has(c))).slice(0,5))q.push([c,[s,...mix([...new Set(sounds)].filter(a=>a!==s)).slice(0,3)],null,'Kana'])
 }
 for(const l of n?[n]:levels){
  const batch=[]
  for(const [t,count] of (n?[10,6,7,5]:[4,2,2,2]).entries()){
   const source=library[l][t===3?2:t]
   const bank=mix(source).map(a=>{
    const ex=mix(a[3])[0]
    return t===3?[ex[0],ex[1],a[0]+' · '+a[1]]:[a[0],a[1],t===2?a[5]+'<br>'+example(ex):t===1?'Readings · '+a[2]:ex?example(ex):'']
   })
   let added=0
   for(const [prompt,correct,detail] of bank){
    if(prev.has(prompt)||seen.has(prompt)||!correct||correct.length>190)continue
    const choices=[correct]
    for(const [,alt] of mix(bank.slice(0,100))){
     if(alt&&alt.length<=190&&!choices.some(x=>x.toLowerCase().split(/[,;] */).some(y=>alt.toLowerCase().split(/[,;] */).includes(y))))choices.push(alt)
     if(choices.length===4)break
    }
    if(choices.length!==4)continue
    seen.add(prompt)
    batch.push([prompt,choices,l,names[t],detail])
    if(++added===count)break
   }
  }
  const texts=mix(passages.filter(a=>+a[0]===l)).map(([,text,p,a,b,c,d,note])=>[text+'<br><br>'+p,[a,b,c,d],l,'Reading',note])
  batch.push(...texts.sort((a,b)=>Number(prev.has(a[0]))-Number(prev.has(b[0]))).slice(0,n?2:1))
  q.push(...mix(batch))
 }
 state['prev'+n]=q.map(a=>a[0]);save();start(q,3)
}
function record(item,ok,persist=true){
 const type=item[3]||(mode===1?'Kana':item[0].startsWith('Which sentence')?'Sentence meaning':'Grammar')
 const stats=state.stats??={}
 const log=stats[type]??={total:0,wrong:0,items:[]}
 log.total++
 if(type==='Kana'){
  const counts=state.kanaCounts??={}
  const pair=counts[item[0]]??=[0,0]
  pair[0]++;if(!ok)pair[1]++
 }
 let old=log.items.find(a=>a[0]===item[0]&&a[1][0]===item[1][0])
 if(!ok){
  log.wrong++
  if(!old){old=[item[0],item[1],null,type,(mode>=7||mode===0||mode===3||mode===5)?item[4]||'':'',0];log.items.push(old)}
  old[5]++
 }else if(old)old[5]=Math.max(0,old[5]-1)
 log.items.sort((a,b)=>b[5]-a[5]);log.items=log.items.slice(0,type==='Kana'?208:80)
 if(persist)save()
}
function review(){
 const counts=Object.entries(state.kanaCounts||{}).filter(([,v])=>v[1]).sort((a,b)=>b[1][1]-a[1][1])
 const stats=Object.entries(state.stats||{}).sort((a,b)=>b[1].wrong-a[1].wrong)
 show('<small>On this device</small><h1>Review</h1>'+dueBanner()+'<br>'+btn('Learned items only →','learnedPractice()')+'<p>Misses include “Unsure”. Practice your most frequent mistakes first. Correct retries lower their priority.</p><h3>Most missed kana</h3>'+
 (counts.length?'<div class="grid">'+counts.slice(0,10).map(([c,[total,errors]])=>'<div>'+c+'<em>'+errors+' / '+total+' missed</em></div>').join('')+'</div><p>'+btn('Practice missed kana','retry(5)')+'</p>':'<p>No missed kana yet. '+btn('Open drills →','kana()','secondary')+'</p>')+
 '<br><h3>Question types</h3>'+(stats.length?stats.map(([name,x])=>'<div class="row"><span>'+name+'<em>'+x.wrong+' missed in '+x.total+' attempts · '+Math.round((1-x.wrong/x.total)*100)+'% correct</em></span>'+(x.items.length?btn('Retry →','retry('+names.indexOf(name)+')','secondary'):'')+'</div>').join(''):'<p>Complete lesson checks or practice tests to see your results here.</p>')+'<br>'+btn('Practice exams →','guide()','secondary'),5)
}
function retry(t){
 const items=state.stats[names[t]].items
 const pending=items.filter(x=>x[5]>0)
 start((pending.length?mix(pending.slice(0,10)):mix(items)).slice(0,10),4)
}
function results(){
 const score=queue.length-miss.length+' / '+queue.length
 const stat=(label,a)=>'<div class="row"><span>'+label+'</span><span>'+(a.length-a.filter(x=>miss.includes(x)).length)+' / '+a.length+'</span></div>'
 if(mode===6)return show('<small>Learned items only</small><h1>'+score+'</h1><p>'+btn('New quiz','startLearned()')+' '+btn('Review settings','learnedPractice()','secondary')+'</p>'+(miss.length?btn('Retry missed','start(miss,6)','secondary'):'')+miss.map(([q,a,,,info])=>'<div class="box">'+q+'<p>'+a[0]+'</p>'+info+'</div>').join(''),5)
 let html='<small>'+(mode===4?'Review':testLevel?'N'+testLevel+' practice':'Placement')+'</small><h1>'+score+'</h1>'
 if(mode===3){
  state['last'+testLevel]=score
  if(!testLevel){
   delete state.paper
   const byLevel=levels.map(n=>queue.filter(x=>x[2]===n))
   const weak=byLevel.findIndex(a=>a.filter(x=>!miss.includes(x)).length/a.length<.75)
   state.target=levels[weak]||1
   html+='<p>'+(weak<0?'All five levels cleared the study target. Review N1.':'Recommended starting level · N'+state.target)+'</p>'+btn('Open N'+state.target+' course','pathHome(state.target)')+byLevel.map((a,i)=>stat('N'+levels[i],a)).join('')
  }
  save()
  html+='<br><h3>By skill</h3>'+names.map(name=>{const a=queue.filter(x=>x[3]===name);return a.length?stat(name,a):''}).join('')
 }
 show(html+'<p>'+btn('Review mistakes','review()','secondary')+' '+btn('Exams','exam()','secondary')+'</p>'+miss.map(([q,a,,,info])=>'<div class="box">'+q+'<p>Answer · '+a[0]+'</p>'+(info||'')+'</div>').join(''),mode===4?5:2)
}

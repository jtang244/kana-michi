const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
 const p=await browser.newPage({viewport:{width:350,height:810}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(process.argv[2]+'#n4')
 p.setDefaultTimeout(4000)
 await p.screenshot({path:'/tmp/path4.png'})
 console.log(await p.evaluate(()=>{
 const diagnostics=[]
 function check(n,i,j){
  const text=main.innerHTML.replace(/<ruby.*?<\/ruby>/g,'')
  if(text.includes('undefined')||document.body.scrollWidth>innerWidth||/[一-龯々]/.test(text))diagnostics.push([n,i,j,text.match(/.{0,15}(undefined|[一-龯々]).{0,15}/)?.[0]])
 }
 let count=0,slideCount=0
 for(const n of [4,3,2,1]){
  pathHome(n)
  const banks=getBanks(n)
  for(const t of [0,1]){
   if(new Set(banks[t].flat()).size!==library[n][t].length||banks[t].some(x=>x.length<(t?1:3)))throw Error('coverage')
  }
  for(let i=0;i<totalLessons(n);i++){
   openPattern(n,i);count++
   for(const [j,part] of deck.slides.entries()){
    slide(j);slideCount++
    if(part.puzzle){const f=main.querySelector(".writing");f.elements.phrase.value=part.puzzle.reading;f.requestSubmit();if(!f.innerText.includes("Correct"))throw Error("missing phrase")}
    if(part.check){checkChoice(0);if(part.order[0]===part.order[1])throw Error('ambiguous check')}
    if(part.words)wordCard(part.words.length-1)
    if(part.characters)characterCard(part.characters.length-1)
    check(n,i,j)
   }
   slide(deck.slides.length)
   while(pos<queue.length){
    if(new Set(options).size!==options.length)throw Error('choices')
    choose(options.indexOf(queue[pos][1][0]));ask()
   }
   if(!progress(n).done.includes(i))throw Error('missing completion')
  }
 }
 for(const n of levels)for(let u=0;u<(n===5?10:chapters[n].length);u++){
  checkpoint(n,u)
  if(queue.length!==12)throw Error('checkpoint '+n+' '+u+' '+queue.length)
  while(pos<queue.length){choose(options.indexOf(queue[pos][1][0]));ask()}
 }
 return [count,slideCount,diagnostics.length,diagnostics.slice(0,12),Object.keys(state.checkpoints).length]
 }))
 await p.evaluate(()=>{beginMock(5);selectMock(1);moveMock(1)})
 await p.reload()
 assert(await p.evaluate(()=>timed.pos===1&&timed.sections[0].items[0].choice!==null))
 console.log(await p.evaluate(()=>{
 const counts=[]
 for(const n of levels){
  const paper=makeSections(n)
  paper.forEach((s,j)=>{
   if(s.items.length!==mockSize(mockPlan[n][j])||s.items.some(a=>a.options.length!==4||!a.options.includes(a.answer)))throw Error('mock '+n)
  })
  counts.push(paper.flatMap(x=>x.items).length)
 }
 timed.deadline=1;mockPage()
 if(timed.section!==1||timed.deadline)throw Error('timer')
 startSection();endSection(true);startSection();endSection(true)
 if(state.mock5!=='0 / 67'&&state.mock5!=='1 / 67')throw Error('mock score')
 for(const key of Object.keys(dueDates))dueDates[key][0]--
 beginRecall();rateCard(0)
 while(reviewQueue.length)rateCard(2)
 if(reviewCount!==20)throw Error('review')
 for(let n of levels){lab(n);listenAnswer(n,0)}
 return [counts,state.mock5,reviewCount]
 }))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

// Run with Playwright Core and a local HTTP server, passing the site URL.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:320,height:740}})
  p.setDefaultTimeout(5000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(process.argv[2])
  const click=text=>p.getByRole('button',{name:text}).first().click()
  await click('Learned items only')
  assert.equal(await p.locator('#practiceType').count(),1)
  await click('Vocabulary')
  await p.locator('#items summary').first().click()
  const field=p.locator('#items details[open] input').first()
  const mark=p.locator('#items details[open] .mark').first()
  assert(await mark.isDisabled())
  await field.fill('wrong')
  assert(await mark.isDisabled())
  await field.fill(await p.evaluate(()=>catalog[0][1][2]))
  await mark.click()
  await p.reload()
  await p.check('#onlyLearned')
  assert.equal(await p.locator('#items summary').count(),1)
  await click('Quiz learned items')
  await click('Start quiz')
  await click('Reveal answer')
  await click('Missed it')
  await click('Continue')
  await click('Retry missed')
  await click('Reveal answer')
  await click('Got it')
  await click('Continue')
  assert.equal(await p.innerText('h1'),'1 / 1')
  await p.evaluate(()=>{lesson(4);slide(deck.slides.length-1)})
  const card=p.locator('.wordFlip input')
  await card.fill('まつ')
  await click('Mark learned')
  await click('✓ Learned')
  assert(await p.locator('.wordFlip .mark').isDisabled())
  await card.fill('待つ')
  await card.press('Enter')
  await p.getByText('✓ Learned').waitFor()
  await click('Next word')
  assert(await p.locator('.wordFlip .mark').isDisabled())
  await p.evaluate(()=>daily())
  await p.selectOption('select[aria-label="Daily level"]','5')
  for(let i=0;i<5;i++)await p.locator('.controls .primary').click()
  await p.locator('.deck .mark').click()
  await click('Take today')
  await p.evaluate(()=>choose(0))
  await p.reload()
  await click('Resume quiz')
  assert.equal(await p.evaluate(()=>pos),1)
  await p.evaluate(()=>{
   while(pos<queue.length){choose(0);ask()}
   if(!state.days[dayNumber()])throw Error('missing daily progress')
   for(const n of levels){
    const d=dailySet(dayNumber(),n)
    const pool=[...d.v,d.k,...learnedBank(0),...learnedBank(1)].map(x=>x[1])
    if(!d.questions.every(([,a],i)=>i<3?a.every(v=>pool.includes(v)):a.length===1))throw Error('daily scope')
    newTest(n)
    if(queue.length!==30||queue.some(q=>q[1].length!==4))throw Error('exam '+n)
   }
   newTest(0)
   if(queue.length!==60)throw Error('placement')
   localStorage.michi=JSON.stringify({done:[0,1],next:2})
  })
  await p.goto(process.argv[2]+'#review')
  await p.reload()
  await p.evaluate(()=>{
   if(!courseItems.slice(0,10).every(a=>isLearned(0,a)))throw Error('lesson migration')
   for(let i=0;i<lessons.length;i++){
    practice(i)
    if(!queue.at(-1)[1].every(v=>[i,...state.done].some(j=>course[j].steps.some(step=>step[2]===v))))throw Error('sentence scope')
   }
   practice(2)
   while(pos<queue.length){choose(options.indexOf(queue[pos][1][0]));ask()}
   if(!state.done.includes(2)||courseItems.slice(10,15).some(a=>isLearned(0,a)))throw Error('completion')
   for(const t of [0,1]){
    for(const a of library[4][t].slice(0,6))state.learned[itemKey(t,a)]=true
   }
   for(const type of ['words','kanji','both']){
    state.practiceType=type
    startLearned()
    if(!queue.every(([q,a,,skill])=>{
     const t=names.indexOf(skill),bank=learnedBank(t)
     return (type==='both'||type===(t?'kanji':'words'))&&bank.some(x=>x[0]===q)&&a.every(v=>bank.some(x=>x[1]===v))
    }))throw Error('unlearned choice')
   }
  })
  assert.deepEqual(errors,[])
  console.log('Learned practice, migration, daily resume, lesson scope and exams passed')
 }finally{await browser.close()}
})()

const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:360,height:800}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(process.argv[2])
  await p.fill('input[type=search]','せんせい')
  assert((await p.locator('#list').innerText()).includes('teacher'))
  await p.fill('input[type=search]','て')
  assert(await p.locator('.lessonEntry').count()>0)
  await p.fill('input[type=search]','')
  await p.locator('#list button').first().click()
  await p.locator('.lessonEntry').first().click()
  await p.reload()
  assert.equal(await p.evaluate(()=>deck.concept.key),'5-0')
  console.log(await p.evaluate(()=>{
   function check(ok,msg){if(!ok)throw Error(msg)}
   check(new Set(trail.map(e=>e.key)).size===529&&trail.length===529,'coverage')
   for(const [j,t] of topics.entries()){
    topicHome(j)
    check(document.querySelectorAll('.lessonEntry').length===t.items.length,t.title)
    for(const d of document.querySelectorAll('.n5unit'))d.open=true
    check(document.body.scrollWidth<=innerWidth,t.title)
   }
   for(const e of trail){
    openConcept(e.id)
    check(deck.concept===e&&deck.i===e.i&&deck.slides.length>2,e.key)
   }
   for(const n of [0,5,4,3,2,1]){
    const e=trail.find(x=>x.n===n&&trail[x.id+1]?.n!==n)
    openConcept(e.id)
    slide(deck.slides.length)
    miss=[queue[0]]
    finish()
    check(!covered(e)&&main.innerText.includes('Retry missed'),'retry '+e.key)
    main.querySelector('.primary').click()
    finish()
    check(covered(e)&&main.innerText.includes('Next lesson'),'finish '+e.key)
    main.querySelector('.primary').click()
    check(deck.concept===trail.slice(e.id+1).find(remaining),'next '+e.key)
   }
   return '529 lessons opened, cross-course navigation passed'
  }))
  await p.reload()
  assert.equal(await p.evaluate(()=>tally(trail)),6)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

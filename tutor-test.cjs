const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:360,height:800}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',error=>{errors.push(error.message);console.error(error.message)})
  await p.goto(process.argv[2]+'#topic-1')
  await p.locator('.tutorLink').first().click()
  await p.locator('main .primary').click()
  await p.reload()
  console.log(await p.evaluate(()=>{
   const verify=(x,msg)=>{if(!x)throw Error(msg)}
   const s=tutor.s
   verify(s.task.mode==='diagnostic','resume')
   for(let i=0;i<3;i++)tutorAnswer(false)
   verify(!s.task&&s.skills.every(x=>!x.level),'placement')
   tutorNext(0)
   tutorAnswer(false)
   verify(s.task.retry===1,'probe')
   tutorAnswer(false)
   verify(s.retest,'explain')
   tutorRetest()
   tutorAnswer(true)
   verify(!s.skills[0].level,'no credit for prompted answer')
   for(let i=0;i<40&&!s.skills.every(x=>x.level===4);i++){
    tutorNext(s.focus)
    tutorAnswer(true)
   }
   verify(s.skills.every(x=>x.level===4),'independent')
   tutorFinal()
   for(let i=0;i<4;i++)tutorAnswer(true)
   verify(s.passed,'final')
   s.skills[0].due--
   tutorNext(1)
   tutorAnswer(false)
   verify(!s.passed&&s.skills[0].level===3,'review')
   const issues=[]
   let checked=0
   for(const topic of topics)for(const ch of topic.chapters){
    tutor.cards=ch.items.map(tutorContent)
    ch.items.forEach((e,j)=>{
     checked++
     for(const k of ['check','apply','write','pair','reverse','reason','probe']){
      const c=tutorCard(j,k)
      if(/[一-龯々]/.test(ruby([c.q,c.why,...c.answers].join(' ')).replace(/<ruby.*?<\/ruby>/g,'')))issues.push([e.key,k,'reading'])
      if(!c.q||!c.why||c.answers.some(a=>!a||!tutorKey(a))||
        (k==='write'?!tutorAccept(plain(ruby(c.answers[0])),c.answers):new Set(c.answers.map(tutorKey)).size!==c.answers.length))issues.push([e.key,k])
     }
    })
   }
   verify(!issues.length&&checked===529,JSON.stringify(issues))
   return {checked,issues}
  }))
  await p.goto(process.argv[2]+'#learn-C-4')
  await p.locator('.tutorLink').click()
  await p.locator('main .primary').click()
  for(let j=0;j<4;j++)await p.locator('.tutorTools button').first().click()
  await p.fill('.writing input','んで')
  await p.locator('.writing button').click()
  if(process.env.SHOTS)await p.screenshot({path:'/tmp/tutor-map.png'})
  await p.locator('.tutorMap button').nth(2).click()
  await p.locator('.tutorTools button').last().click()
  await p.locator('main details summary').click()
  await p.locator('#tutorRecord + button').click()
  assert(await p.locator('.tutorQuestion').count())
  await p.locator('.tutorTools button').first().click()
  if(process.env.SHOTS)await p.screenshot({path:'/tmp/tutor-help.png'})
  assert(await p.evaluate(()=>tutorAccept('よんで',['読[よ]んで'])&&!tutorAccept('よん',['読[よ]んで'])&&document.body.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

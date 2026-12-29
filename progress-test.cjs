const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:360,height:820}})
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  await p.goto(process.argv[2])
  const stats=()=>p.evaluate(()=>studyStats())
  const initial=await stats()
  console.log(initial)
  assert.equal(initial.fraction,0)
  assert.equal(await p.getByRole('progressbar').count(),5)
  await p.evaluate(()=>{
   state.done=[0]
   progress(5).done=[3]
   progress(5).tested=[3]
   for(const keys of inventory)state.learned[keys.values().next().value]=true
   save()
  })
  await p.reload()
  assert.deepEqual((await stats()).skills.map(s=>s[1]),[2,2,1,1])
  await p.evaluate(()=>{
   for(const e of trail)if(!covered(e))(e.n?progress(e.n):state).done.push(e.i)
   home()
  })
  assert.equal((await stats()).fraction,.5+.25/initial.skills[2][2]+.25/initial.skills[3][2])
  if(process.env.SHOTS)await p.screenshot({path:'/tmp/michi-mobile.png'})
  for(const width of [320,540,600,901,1280]){
   await p.setViewportSize({width,height:840})
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  if(process.env.SHOTS)await p.screenshot({path:'/tmp/michi-wide.png'})
  await p.evaluate(()=>{
   for(const keys of inventory)for(const key of keys)state.learned[key]=true
   home()
  })
  assert.equal((await stats()).fraction,1)
  assert.equal(await p.locator('.journey strong').innerText(),'100%')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

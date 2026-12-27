const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
 const p=await browser.newPage({viewport:{width:360,height:810}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(4000)
 await p.goto(process.argv[2]+'#exams')
 await p.getByText('Standard',{exact:true}).or(p.locator('.placementOptions button').first()).first().click()
 console.log(await p.evaluate(()=>{
  function verify(ok,msg){if(!ok)throw Error(msg)}
  verify(queue.length===60,'standard')
  const first=queue.find(x=>Number.isInteger(x[5]))
  while(pos<60)choose(queue[pos]===first?-1:options.indexOf(queue[pos][1][0]))
  verify(state.placement.earned.length===14&&state.placement.gaps.length===1,'single miss')
  verify(!progress(first[2]).done.includes(first[5]),'no partial credit')
  for(const n of levels){
   pathHome(n)
   verify(document.querySelectorAll('.placed').length===progress(n).tested.length,'labels')
   verify(!progress(n).done.includes(progress(n).next),'up next')
  }
  let [n,i]=state.placement.earned[0]
  if(n===5)n5Practice(i);else patternQuiz(n,i)
  while(pos<queue.length){choose(options.indexOf(queue[pos][1][0]));ask()}
  verify(progress(n).done.includes(i)&&!tested(n,i),'complete after placement')
  const prev=new Set(state.prev0)
  newTest(0,true)
  verify(!queue.some(x=>prev.has(x[0])),'repeated prompt')
  while(pos<60)choose(queue[pos][2]===4?-1:options.indexOf(queue[pos][1][0]))
  verify(queue[60][2]===4,'start at weak level')
  while(pos<70)choose(-1)
  verify(queue[70][2]===5,'move down')
  while(pos<80)choose(options.indexOf(queue[pos][1][0]))
  verify(queue[80][2]===4,'move up')
  return 'Standard mapping, missed items, study conversion and adaptive routing passed'
 }))
 await p.reload()
 await p.getByText('Resume · 81 / 120').click()
 console.log(await p.evaluate(()=>{
  if(pos!==80||!adaptive)throw Error('resume')
  while(pos<120)choose(options.indexOf(queue[pos][1][0]))
  const {earned,gaps}=state.placement
  if(earned.length+gaps.length!==45||state.paper)throw Error('adaptive count')
  if(new Set(queue.map(x=>x[0])).size!==120)throw Error('duplicate')
  const before=levels.map(n=>JSON.stringify(progress(n).done))
  newTest(0,true)
  while(pos<120)choose(-1)
  if(levels.some((n,i)=>JSON.stringify(progress(n).done)!==before[i]))throw Error('lost progress')
  if(state.placement.earned.length)throw Error('incorrect credit')
  for(const n of levels)for(let i=0;i<totalLessons(n);i++){
   const pair=pairFor(n,i)
   if(pair.some(x=>x[2]!==n||x[5]!==i||x[1].length<2||new Set(x[1]).size!==x[1].length))throw Error('bad pair '+n+' '+i)
  }
  return 'Resume, 45 lesson pairs, retake protection and 505 lesson IDs passed'
 }))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()

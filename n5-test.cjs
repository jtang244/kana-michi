// Pass a locally served site URL, as for learned-test.cjs.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
  const p=await browser.newPage({viewport:{width:320,height:760}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4000)
  await p.goto(process.argv[2]+'#n5')
  await p.getByText('Open lesson',{exact:false}).click()
  await p.getByText('Next →',{exact:true}).click()
  await p.locator('.choices button').first().click()
  await p.locator('#soundResult button').click()
  await p.evaluate(()=>{
   const expect=(ok,problem)=>{if(!ok)throw Error(problem)}
   const seen=new Set(n5Content.flatMap(c=>c[1]?c[1].split(' ').map(Number):[]))
   expect(seen.size===81&&library[5][2].every((_,j)=>seen.has(j)),'Grammar coverage')
   expect(new Set(n5Words.flat()).size===674&&new Set(n5Kanji.flat()).size===84,'Study lists')
   const scan=()=>{
    const html=main.innerHTML.replace(/<ruby.*?<\/ruby>/g,'')
    expect(!/[一-龯々]/.test(html)&&!html.includes('undefined')&&document.body.scrollWidth<=innerWidth,'Display in '+deck.title)
   }
   for(let i=0;i<60;i++){
    n5Lesson(i)
    for(let j=0;j<deck.slides.length;j++){
     slide(j)
     const part=deck.slides[j]
     main.querySelectorAll('details').forEach(d=>d.open=true)
     scan()
     if(part.check){checkChoice(0);scan()}
     if(part.rows)part.rows.forEach((_,k)=>{n5Sounds(k);scan()})
     if(part.words)part.words.forEach((a,k)=>{
      wordCard(k)
      const form=main.querySelector('.writing')
      form.elements.word.value=a[2]
      expect(checkWriting(form,a),'Input '+a[4])
      scan()
     })
    }
    slide(deck.slides.length)
    expect(queue.length===3&&mode===7,'Quiz size')
    while(pos<queue.length){scan();choose(i===0&&pos===1?-1:options.indexOf(queue[pos][1][0]));scan();ask()}
    if(!i){
     expect(!n5Done(i)&&miss.length===1,'Incomplete lesson')
     start(miss,7);choose(options.indexOf(queue[0][1][0]));ask()
    }
    expect(n5Done(i),'Completion '+i)
   }
   expect(!state.done.length&&state.next===4,'Original lessons unchanged')
  })
  await p.reload()
  assert.equal(await p.evaluate(()=>state.n5.done.length),60)
  assert.deepEqual(errors,[])
  console.log('N5 content, slides, quizzes, retries, writing and saved progress passed')
 }finally{await browser.close()}
})()

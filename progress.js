// The original lessons sometimes teach the same pattern as a later lesson.
// Use the shared grammar reference IDs so those patterns count once.
const originalGrammar=[
 '5-0','5-4 5-9','5-32 5-33','5-77 5-78','5-42','5-49','5-48','5-44 5-45',
 '5-34','4-60','5-52','4-21','4-26','5-60 4-42','relative-clause','4-36',
 '4-2 4-3','4-49','4-27','4-28','4-77','4-78','3-1','4-73'
]
function grammarKeys(e){
 if(!e.n)return originalGrammar[e.i].split(' ')
 if(e.n===5)return n5Content[e.i][1].split(' ').filter(Boolean).map(id=>'5-'+id)
 return [e.key]
}
function studyInventory(){
 const groups=[new Set(),new Set()]
 for(const [type,keys] of groups.entries()){
  for(const n of levels)for(const item of library[n][type])keys.add(itemKey(type,item))
 }
 for(const item of courseItems)groups[0].add(itemKey(0,item))
 return groups
}
const inventory=studyInventory()
const patternCount=new Set(trail.flatMap(grammarKeys)).size
function studyStats(){
 const done=trail.filter(covered)
 const [words,characters]=inventory.map(keys=>{
  let count=0
  for(const key of keys)if(state.learned[key])count++
  return [count,keys.size]
 })
 const skills=[
  ['Lessons',done.length,trail.length],
  ['Grammar',new Set(done.flatMap(grammarKeys)).size,patternCount],
  ['Vocabulary',...words],
  ['Kanji',...characters]
 ]
 const fraction=skills.reduce((sum,[,value,max])=>sum+value/max,0)/skills.length
 return {skills,fraction}
}
function completionBar(name,value,max){
 const width=value/max*100
 return `<div class="meter" role="progressbar" aria-label="${name}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${max}">
  <div style="width:${width}%">${value?'<span></span>':''}</div></div>`
}
function progressPanel(){
 const {skills,fraction}=studyStats()
 const percent=fraction*100
 const display=percent>0&&percent<0.1?'&lt;0.1':Math.floor(percent*10)/10
 const level=Math.floor(fraction*20)+1
 return `<section class="journey" aria-label="Your progress">
 <div class="overall">
 <div class="statLine"><div class="rank">
 <svg aria-hidden="true" viewBox="0 0 40 44" width="36" height="40" fill="none">
 <path d="M20 2 38 12V32L20 42 2 32V12Z" stroke="currentColor" stroke-width="2"/>
 <circle cx="25" cy="15" r="5" fill="#ff9069"/>
 <path d="M7 27 16 14 23 24 27 20 33 27M13 31H27" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/>
 </svg><div><b>${fraction===1?'Complete':'Level '+pad(level)}</b><span>Overall progress</span></div></div>
 <strong>${display}%</strong></div>
 ${completionBar('Overall progress',percent,100)}
 </div>
 <div class="skillBars">${skills.map(([title,n,max])=>`<div>
 <div class="statLine"><b>${title}</b><span><b>${n.toLocaleString('en-US')}</b> / ${max.toLocaleString('en-US')}</span></div>
 ${completionBar(title,n,max)}</div>`).join('')}</div>
 <details><summary>How progress works</summary>
 <div>Each bar contributes 25% to your overall progress. Every 5% earns a level.
 Finishing a lesson or testing out credits its grammar patterns once, even if they appear again.
 Write a word or its reading and select “Mark learned” to count it. Mark kanji learned on their cards.
 Progress is saved in this browser.</div></details></section>`
}

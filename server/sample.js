// Isolated, process-local sample data. No production credentials required.
const records = new Map()
for (const [company,role,stage,days] of [
  ['Northstar','Backend Engineer','Interview',1],
  ['Orbit Labs','ML Intern','Applied',3],
  ['Pine Studio','React Developer','Offer',5],
  ['Linear Bay','Data Analyst','Applied',-1],
  ['Willow','Software Engineer','Closed',null]
]) {
  const _id = String(records.size)
  const date = new Date()
  date.setDate(date.getDate()+days)
  records.set(_id,{_id,company,role,stage,followUp:days===null ? '' :
    new Date(date-date.getTimezoneOffset()*60000).toISOString().slice(0,10)})
}
export const demo = {
  find:()=>({toArray:()=>Array.from(records.values())}),
  insertOne:item=>records.set(item._id,item),
  replaceOne:({_id},item)=>{
    const matchedCount = Number(records.has(_id))
    if(matchedCount) records.set(_id,item)
    return {matchedCount}
  },
  deleteOne:({_id})=>({deletedCount:Number(records.delete(_id))})
}


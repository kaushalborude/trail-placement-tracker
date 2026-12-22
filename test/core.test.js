import test from 'node:test'
import assert from 'node:assert/strict'
import {validate,visible} from '../core.js'

const item = {company:'Acme',role:'Developer',stage:'Applied',followUp:'2028-02-29'}
test('trim fields and discard injected properties',()=>{
  assert.deepEqual(validate({...item,company:' Acme ',_id:42}),item)
})
test('reject malformed records and impossible dates',()=>{
  for (const patch of [{company:' '},{role:[]},{role:'x'.repeat(81)},{stage:'Unknown'},
    {followUp:'2027-02-29'},{followUp:'2028-04-31'},{followUp:null}])
    assert.throws(()=>validate({...item,...patch}),RangeError)
})
test('follow-up dates match four-digit HTML calendar years',()=>{
  for (const followUp of ['', '0001-01-01','2000-02-29','9999-12-31'])
    assert.equal(validate({...item,followUp}).followUp,followUp)
  for (const followUp of ['0000-01-01','1900-02-29','2027-13-01','2027-1-01',
    ' 2027-01-01','2027-01-01T00:00:00Z'])
    assert.throws(()=>validate({...item,followUp}),RangeError)
})
test('close clears reminder',()=>{
  assert.equal(validate({...item,stage:'Closed'}).followUp,'')
})
test('combine filters and keep undated entries last',()=>{
  const other = {...item,followUp:''}
  const earlier = {...item,followUp:'2027-01-01'}
  const rows = [other,item,earlier,{...item,stage:'Offer'}]
  assert.deepEqual(visible(rows,'Applied',' DEV '),[earlier,item,other])
  assert.equal(visible(rows,'','acme').length,4)
  assert.equal(visible(rows,'','xyz').length,0)
})
import {registerRoutes} from '../server/routes.js'
import {demo} from '../server/sample.js'

test('route handlers create, edit, list, delete and handle missing records',async()=>{
  const handlers = {}
  const app = {}
  for (const method of ['get','post','put','delete'])
    app[method] = (_,fn)=>{handlers[method]=fn}
  registerRoutes(app,demo)
  const res = {status(n){this.code=n;return this},json(data){return data},end(){}}
  const created = await handlers.post({body:item},res)
  assert.equal(res.code,201)
  const params = {id:created._id}
  await handlers.put({params,body:{...item,stage:'Interview'}},res)
  const list = await handlers.get({},res)
  assert.equal(list.find(x=>x._id===params.id).stage,'Interview')
  await handlers.delete({params},res)
  assert.equal(res.code,204)
  await handlers.delete({params},res)
  assert.equal(res.code,404)
})

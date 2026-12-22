import test from 'node:test'
import assert from 'node:assert/strict'
import {MongoClient} from 'mongodb'
import {createApp} from '../server/app.js'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'

test('HTTP and MongoDB lifecycle',async t=>{
  const client = new MongoClient('mongodb://127.0.0.1:27017/trail_test',{serverSelectionTimeoutMS:3000})
  t.after(()=>client.close())
  await client.connect()
  const collection = client.db().collection(randomUUID())
  const server = createApp(collection).listen(0,'127.0.0.1')
  await once(server,'listening')
  try {
    const url = 'http://127.0.0.1:'+server.address().port+'/api/applications'
    const send = (method,data,path='')=>fetch(url+path,{method,body:JSON.stringify(data),
      headers:{'Content-Type':'application/json'}})
    assert.equal((await send('POST',{})).status,400)
    const item = {company:'Acme',role:'Engineer',stage:'Applied',followUp:''}
    const response = await send('POST',item)
    assert.equal(response.status,201)
    const path = '/'+(await response.json())._id
    assert.equal((await send('PUT',{...item,stage:'Offer'},path)).status,200)
    assert.equal((await (await fetch(url)).json())[0].stage,'Offer')
    assert.equal((await send('DELETE',undefined,path)).status,204)
    assert.equal((await send('DELETE',undefined,path)).status,404)
    assert.equal(await collection.countDocuments(),0)
  } finally {
    server.close()
    await collection.drop()
  }
})

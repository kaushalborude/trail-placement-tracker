import {validate} from '../core.js'
import {randomUUID} from 'node:crypto'

export function registerRoutes(app,collection) {
  const path = '/api/applications'
  app.get(path, async (_,res) => res.json(await collection.find().toArray()))
  app.post(path, async (req,res) => {
    const item = {...validate(req.body), _id:randomUUID()}
    await collection.insertOne(item)
    return res.status(201).json(item)
  })
  app.put(path+'/:id', async (req,res) => {
    const item = {...validate(req.body), _id:req.params.id}
    const result = await collection.replaceOne({_id:item._id},item)
    if (!result.matchedCount) return res.status(404).json({error:'Application no longer exists'})
    res.json(item)
  })
  app.delete(path+'/:id', async (req,res) => {
    const result = await collection.deleteOne({_id:req.params.id})
    if (!result.deletedCount) return res.status(404).json({error:'Application no longer exists'})
    res.status(204).end()
  })
}

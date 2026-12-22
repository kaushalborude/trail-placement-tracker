import express from 'express'
import {registerRoutes} from './routes.js'


export function createApp(collection) {
  const app = express()
  app.use(express.json({limit:'8kb'}))
  registerRoutes(app,collection)
  app.use(express.static('dist'))
  app.use((error,req,res,next) => {
    if (error instanceof RangeError) return res.status(400).json({error:error.message})
    if (error.status === 413) return res.status(413).json({error:'Request too large'})
    if (error.status === 400) return res.status(400).json({error:'Malformed request'})
    console.error(error.name)
    res.status(500).json({error:'Storage unavailable. Please retry.'})
  })
  return app
}


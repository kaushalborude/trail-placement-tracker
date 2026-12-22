import {MongoClient} from 'mongodb'
import {createApp} from './app.js'

const db = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/trail',
  {serverSelectionTimeoutMS:5000})
try {
  await db.connect()
  createApp(db.db().collection('applications')).listen(3000,'127.0.0.1',
    () => console.log('Trail running at http://127.0.0.1:3000'))
} catch {
  console.error('Cannot connect to MongoDB. Check MONGODB_URI and server availability.')
  await db.close()
  process.exitCode = 1
}

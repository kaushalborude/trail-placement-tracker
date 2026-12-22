import {createApp} from './app.js'
import {demo} from './sample.js'
createApp(demo).listen(3001,'127.0.0.1',()=>console.log('Temporary demo at http://127.0.0.1:3001'))


import 'dotenv/config'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import reportRoutes from './routes/reportRoutes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


const app = express()
const PORT = process.env.PORT || 3000;

app.use(express.json()) //parse the incoming json request eg{ ticker ; ["RELIANCE, "TCS"]}

app.use(express.static(path.join(__dirname, 'public'))) // automatically serves you frontend files whenever browse request them

app.use('/api', reportRoutes); // mount api routes

app.listen(PORT, ()=>{
    console.log(`FinSight running at http://localhost:${PORT}`)
})
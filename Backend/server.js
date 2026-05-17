import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import {fileURLToPath} from 'url'
const __filename=fileURLToPath(import.meta.url)
const __dirname=path.dirname(__filename)
const DATA_FILE=path.join(__dirname,'events.json')
const app=express()
const PORT=3000
app.use(express.json())
app.use(cors())

function readEvents(){
  if(!fs.existsSync(DATA_FILE)){
    fs.writeFileSync(DATA_FILE,'[]')
    return []
  }
  const data=fs.readFileSync(DATA_FILE,'utf-8')
  try{
    return JSON.parse(data)
  }catch(error){
    console.error('Error parsing events file:',error)
    return []
  }
}


function writeEvents(events){
  fs.writeFileSync(DATA_FILE,JSON.stringify(events,null,2))
}


app.post('/events',(req,res)=>{
  const {demoId,viewerId,event,progress,timestamp}=req.body
  if(!demoId || !viewerId || !event){
    return res.status(400).json({error:'Missing required fields'})
  }

  const newEvent={
    demoId,
    viewerId,
    event,
    progress:progress || 0,
    timestamp:timestamp || new Date().toISOString()
  }

  const previousEvents=readEvents()
  previousEvents.push(newEvent)
  writeEvents(previousEvents)
  res.status(201).json({message:'Event recorded successfully'})
})

app.get('/demos/:demoId/stats',(req,res)=>{
  const {demoId}=req.params
  const allEvents=readEvents()

  const demoEvents=allEvents.filter(e=>e.demoId===demoId)
  if(demoEvents.length===0){
    return res.json({
      demoId,
      totalViews:0,
      uniqueViewers:0,
      avgCompletion:0,
      funnel:{
        started:0,
        reached25:0,
        reached50:0,
        reached75:0,
        completed:0
      }
    })
  }

  const totalViews=demoEvents.filter(e=>e.event==='play').length

  const viewerIds=[...new Set(demoEvents.map(e=>e.viewerId))]
  const uniqueViewers=viewerIds.length


  const maxProgressPerViewer=viewerIds.map(id=>{
    const events=demoEvents.filter(e=>e.viewerId===id)
    const progress=events.map(e=>e.progress||0)
    return Math.max(...progress)
  })

  const sum=maxProgressPerViewer.reduce((acc,sum)=>acc+sum,0)
  const avgCompletion=Math.round(sum/uniqueViewers)

  const started=uniqueViewers
  const reached25=maxProgressPerViewer.filter(p=>p>=25).length
  const reached50=maxProgressPerViewer.filter(p=>p>=50).length
  const reached75=maxProgressPerViewer.filter(p=>p>=75).length
  const completed=maxProgressPerViewer.filter(p=>p>=100).length

  const funnel={
    started:started,
    reached25:reached25,
    reached50:reached50,
    reached75:reached75,
    completed:completed
  }
  res.json({
    demoId,
    totalViews,
    uniqueViewers,
    avgCompletion,
    funnel
  })
})



app.listen(PORT,()=>{
  console.log(`server is running on port ${PORT}`)
})

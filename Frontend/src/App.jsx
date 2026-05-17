import React,{useState} from 'react'

function App() {
  const [demoId, setDemoId] = useState('')
  const [stats, setStats] = useState({})

  const fetchData=async()=>{
    if(!demoId.trim()) return;
    try{
      const res=await fetch(`http://localhost:3000/demos/${demoId}/stats`)
      const data=await res.json()
      setStats(data)
    }catch(err){
      console.log(err)
    }
  }
  return (
    <div className="min-h-screen bg-gray-100 p-8">
    <h1 className="text-3xl font-bold mb-6 text-center">Demo Analytics Dashboard</h1>
    <div className="flex justify-center gap-3 mb-8">
      <input 
        type="text" 
        placeholder="Enter demo ID (e.g. demo-1)"
        value={demoId} 
        onChange={(e)=>setDemoId(e.target.value)}
        className="px-4 py-2 border border-gray-300 rounded-lg w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button onClick={fetchData} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
        Get Stats
      </button>
    </div>
    {stats && stats.demoId && (
  <div className="p-6">
    <div className="flex gap-6 mb-6">
      <div className="bg-white p-4 rounded shadow text-center">
        <p className="text-3xl font-bold">{stats.totalViews}</p>
        <p className="text-gray-500">Total Views</p>
      </div>
      <div className="bg-white p-4 rounded shadow text-center">
        <p className="text-3xl font-bold">{stats.uniqueViewers}</p>
        <p className="text-gray-500">Unique Viewers</p>
      </div>
      <div className="bg-white p-4 rounded shadow text-center">
        <p className="text-3xl font-bold">{stats.avgCompletion}%</p>
        <p className="text-gray-500">Avg Completion</p>
      </div>
    </div>

    <h2 className="text-xl font-bold mb-4">Drop-off Funnel</h2>
    {Object.entries(stats.funnel).map(([key, value]) => {
      const colors = {
        started: '#ef4444',
        reached25: '#f97316',
        reached50: '#eab308',
        reached75: '#84cc16',
        completed: '#22c55e'
      }
      return (
      <div key={key} className="mb-3">
        <div className="flex justify-between text-sm mb-1 font-medium">
          <span>{key}</span>
          <span>{value} ({stats.uniqueViewers ? Math.round((value / stats.uniqueViewers) * 100) : 0}%)</span>
        </div>
        <div className="w-full bg-gray-200 rounded h-6">
          <div
            className="h-6 rounded"
            style={{ 
              width: `${stats.uniqueViewers ? (value / stats.uniqueViewers) * 100 : 0}%`,
              backgroundColor: colors[key] || '#3b82f6'
            }}
          ></div>
        </div>
      </div>
      )
    })}
  </div>
)}
    </div>
  )
}

export default App
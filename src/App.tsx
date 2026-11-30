import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts'
import { useState, useEffect } from 'react'
import './App.css'

const supabaseUrl = 'https://wqfnsvwdsrwdwaktshxq.supabase.co/rest/v1/sensor_data'
const ledUrl = 'https://wqfnsvwdsrwdwaktshxq.supabase.co/rest/v1/led_control'
const supabaseKey = 'sb_publishable_zuD2o8pT51lMDOjv70wMdA_RqAru3IU'

type SensorData = {
  id: number
  created_at: string
  lux: number
}

function App() {
  const [data, setData] = useState<SensorData[]>([])
  
  async function setLED(state: boolean) {
    await fetch(ledUrl + '?id=eq.1', {
      method: 'PATCH',
      headers: {
        apikey: supabaseKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ led: state })
    })
  }


  async function getData() {
    const response = await fetch(
      supabaseUrl + '?select=*&order=id.desc&limit=10',
      {
        headers: {
          apikey: supabaseKey
        }
      }
    )

    const json = await response.json()
    setData(json)
  }

  useEffect(() => {
    getData()
    const timer = setInterval(getData, 5000)
    return () => clearInterval(timer)
  }, [])

  const isBright = data.length > 0 && data[0].lux > 20

  return (
    <div className="cartoon-container">
      <header className="cartoon-header">
        <h1>CLASSROOM LUX MONITOR</h1>
        <button className="comic-btn" onClick={getData}>
          💖 REFRESH
        </button>
      </header>

      {data.length > 0 && (
        <div className={`comic-card ${isBright ? 'pink-mode' : 'blue-mode'}`}>
          <div className="badge">{isBright ? '🌸 PINK VIBES!' : '💧 AQUA VIBES!'}</div>
          <div className="lux-display">
            {data[0].lux.toFixed(1)} <span className="unit">LUX</span>
          </div>
          <p className="status-text">
            {isBright ? 'お部屋は明るいよ！✨' : 'まったりリラックスタイム... 🌙'}
          </p>
        </div>
      )}

      <section className="comic-box chart-box">
        <h3>📈 LIGHT LEVEL HISTORY</h3>
        <div className="chart-inner">
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={[...data].reverse()}>
              <CartesianGrid strokeDasharray="4 4" stroke="#000" strokeWidth={1.5} />
              <XAxis dataKey="id" stroke="#000" tick={{ fill: '#000', fontWeight: 'bold' }} />
              <YAxis stroke="#000" tick={{ fill: '#000', fontWeight: 'bold' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#70d6ff',
                  border: '3px solid #000',
                  borderRadius: '0px',
                  boxShadow: '4px 4px 0px #000',
                  color: '#000',
                  fontWeight: 'bold'
                }}
              />
              <Line
                type="step"
                dataKey="lux"
                stroke="#ff477e"
                strokeWidth={4}
                dot={{ fill: '#70d6ff', stroke: '#000', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 8, fill: '#ff70a6', stroke: '#000', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="comic-box table-box">
        <h3>📋 LOG DATA</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>TIME</th>
                <th>LUX</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>{new Date(item.created_at).toLocaleTimeString()}</td>
                  <td className="highlight-lux">{item.lux.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <h2>LED制御</h2>

      <button onClick={() => setLED(true)}>
        LED ON
      </button>

      <button onClick={() => setLED(false)}>
        LED OFF
      </button>

    </div>
  )
}

export default App
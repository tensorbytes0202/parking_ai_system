import React, { useState, useEffect, useRef } from 'react'
import Sidebar from './components/Sidebar'
import DashboardView from './views/DashboardView'
import HistoryView from './views/HistoryView'
import AlertsView from './views/AlertsView'
import { AlertTriangle, Lock, VolumeX, Volume2 } from 'lucide-react'

export default function App() {
  const [currentView, setView] = useState('dashboard')
  const [lastEvent, setLastEvent] = useState(null)
  const [isServerOffline, setIsServerOffline] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  
  // High-Tech Red Alert Overlay States
  const [showBlacklistOverlay, setShowBlacklistOverlay] = useState(false)
  const [blacklistAlertDetails, setBlacklistAlertDetails] = useState({ plate_no: '', reason: '' })

  const [stats, setStats] = useState({
    slots: { total: 24, occupied: 0, layout: [] },
    metrics: { revenue: 0.0, entries_today: 0, alerts_count: 0 },
    charts: { hourly: [], colors: [], brands: [] },
    alerts: []
  })

  // Audio Context Ref to synthesize high-quality cyber sirens and beeps
  const audioContextRef = useRef(null)
  const sirenIntervalRef = useRef(null)

  // Initialize Audio Context on first interaction
  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
  }

  // Play synthetic clean cyber beep (for normal cars scan)
  const playBeep = () => {
    if (isMuted) return
    try {
      initAudio()
      const ctx = audioContextRef.current
      if (ctx.state === 'suspended') ctx.resume()

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, ctx.currentTime) // High pitch crystal beep
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)
      
      osc.connect(gain)
      gain.connect(ctx.destination)
      
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } catch (e) {
      console.log("Audio play error:", e)
    }
  }

  // Start continuous security siren (for blacklisted cars)
  const startSiren = () => {
    if (isMuted) return
    try {
      initAudio()
      const ctx = audioContextRef.current
      if (ctx.state === 'suspended') ctx.resume()
      
      if (sirenIntervalRef.current) return // Already running

      let toggle = false
      sirenIntervalRef.current = setInterval(() => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        
        osc.type = 'sawtooth' // High visibility alert frequency
        osc.frequency.setValueAtTime(toggle ? 600 : 900, ctx.currentTime)
        gain.gain.setValueAtTime(0.05, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
        
        osc.connect(gain)
        gain.connect(ctx.destination)
        
        osc.start()
        osc.stop(ctx.currentTime + 0.4)
        toggle = !toggle
      }, 500)
    } catch (e) {
      console.log("Siren trigger error:", e)
    }
  }

  // Stop security siren
  const stopSiren = () => {
    if (sirenIntervalRef.current) {
      clearInterval(sirenIntervalRef.current)
      sirenIntervalRef.current = null
    }
  }

  // Fetch Dashboard Stats from FastAPI
  const fetchDashboardStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats')
      if (res.ok) {
        const data = await res.json()
        setStats(data)
        setIsServerOffline(false)
      } else {
        setIsServerOffline(true)
      }
    } catch (e) {
      setIsServerOffline(true)
    }
  }

  useEffect(() => {
    // Initial fetch
    fetchDashboardStats()

    // 1. Establish regular analytics polling (every 3 seconds)
    const statsPoll = setInterval(fetchDashboardStats, 3000)

    // 2. Establish live WebSocket for instant event push
    let wsUrl = `ws://${window.location.hostname}:8000/api/camera/ws`
    
    let ws = null
    const connectWS = () => {
      ws = new WebSocket(wsUrl)
      
      ws.onopen = () => {
        console.log("WebSocket connected to gateway AI telemetry.")
      }
      
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data)
          if (payload.type === 'AI_EVENT') {
            console.log("AI Telemetry Scanned event received:", payload)
            
            // Set event panel
            setLastEvent(payload)
            
            // Trigger beep or siren
            if (payload.is_blacklist) {
              setBlacklistAlertDetails({
                plate_no: payload.plate_no,
                reason: payload.reason
              })
              setShowBlacklistOverlay(true)
              startSiren()
            } else {
              playBeep()
            }
            
            // Instantly update stats
            fetchDashboardStats()
          }
        } catch (e) {
          console.error("Error processing WS payload:", e)
        }
      }
      
      ws.onclose = () => {
        // Retry connection in 3 seconds
        setTimeout(connectWS, 3000)
      }
    }

    connectWS()

    return () => {
      clearInterval(statsPoll)
      if (ws) ws.close()
      stopSiren()
    }
  }, [isMuted])

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentView={currentView}
        setView={setView}
        alertsCount={stats.metrics.alerts_count}
      />

      {/* Main Panel View Area */}
      <div className="main-content" style={{ position: 'relative' }}>
        
        {/* Mute controller in header */}
        <div style={{ position: 'absolute', top: '30px', right: '30px', zIndex: 10 }}>
          <button 
            onClick={() => {
              const nextMuted = !isMuted
              setIsMuted(nextMuted)
              if (nextMuted) stopSiren()
            }}
            className="cyber-button"
            style={{ padding: '8px 12px', borderRadius: '6px' }}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span style={{ fontSize: '12px' }}>{isMuted ? 'Muted' : 'Sound Active'}</span>
          </button>
        </div>

        {/* Dynamic Route Render */}
        {currentView === 'dashboard' && (
          <DashboardView
            stats={stats}
            lastEvent={lastEvent}
            isServerOffline={isServerOffline}
            setView={setView}
          />
        )}

        {currentView === 'history' && (
          <HistoryView isServerOffline={isServerOffline} />
        )}

        {currentView === 'alerts' && (
          <AlertsView isServerOffline={isServerOffline} />
        )}

      </div>

      {/* --- FULL SCREEN SECURITY BREACH RED ALERT OVERLAY --- */}
      {showBlacklistOverlay && (
        <div 
          className="pulse-glow-red"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            background: 'rgba(7, 2, 5, 0.95)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            textAlign: 'center',
            padding: '24px',
            color: '#fff'
          }}
        >
          <div style={{ border: '3px solid var(--accent-magenta)', width: '90px', height: '90px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px', background: 'rgba(244,63,94,0.1)' }}>
            <AlertTriangle size={48} className="neon-text-magenta" />
          </div>

          <h1 className="neon-text-magenta" style={{ fontSize: '38px', fontWeight: '900', letterSpacing: '-0.5px', marginBottom: '10px' }}>
            SECURITY LOCKDOWN ACTIVE
          </h1>
          
          <h2 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'monospace', letterSpacing: '2px', background: 'rgba(255,255,255,0.05)', padding: '8px 24px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', display: 'inline-block', marginBottom: '20px' }}>
            PLATE: {blacklistAlertDetails.plate_no}
          </h2>

          <div className="glass-panel" style={{ maxWidth: '500px', padding: '20px', background: 'rgba(244,63,94,0.05)', borderColor: 'rgba(244,63,94,0.3)', borderRadius: '12px', marginBottom: '30px' }}>
            <span style={{ fontSize: '12px', color: 'var(--accent-magenta)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
              REASON FOR DETENTION
            </span>
            <p style={{ fontSize: '16px', fontWeight: '500', marginTop: '6px', color: '#f3f4f6' }}>
              {blacklistAlertDetails.reason}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <button 
              onClick={() => {
                setShowBlacklistOverlay(false)
                stopSiren()
              }}
              className="cyber-button-magenta"
              style={{
                padding: '12px 32px',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '700',
                fontSize: '15px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Lock size={16} />
              <span>Dismiss & Override Barrier</span>
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

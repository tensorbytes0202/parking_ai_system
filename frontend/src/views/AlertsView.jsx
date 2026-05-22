import React, { useState, useEffect } from 'react'
import { ShieldAlert, RefreshCw, Calendar, Trash2 } from 'lucide-react'

export default function AlertsView({ isServerOffline }) {
  const [alerts, setAlerts] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  // Fetch security flags from backend
  const fetchAlerts = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/dashboard/stats')
      if (res.ok) {
        const data = await res.json()
        setAlerts(data.alerts || [])
      }
    } catch (e) {
      console.error("Error fetching alerts:", e)
      // Dynamic fallback mock data
      if (alerts.length === 0) {
        setAlerts([
          { id: 1, plate_no: 'DL3CAY7788', reason: 'Suspected Stolen Vehicle (FIR #9983)', alert_level: 'HIGH', timestamp: new Date(Date.now() - 600000).toISOString() },
          { id: 2, plate_no: 'DL1CAB0007', reason: 'Unpaid Parking Tolls (Multiple Warnings)', alert_level: 'HIGH', timestamp: new Date(Date.now() - 3600000 * 3).toISOString() }
        ])
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* View Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>
            Security <span className="neon-text-magenta">Threats</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Flagged license plates, stolen vehicles, and custom blacklist gate alarms.
          </p>
        </div>

        <button 
          onClick={fetchAlerts}
          className="cyber-button"
          style={{ height: '42px' }}
        >
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Threats Grid Catalog */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
        {isLoading ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Threat radar scanning...
          </div>
        ) : alerts.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-green)', boxShadow: '0 0 10px var(--accent-green)' }}></span>
            <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>All Clear. No Security Threat Flags Logged.</p>
            <p style={{ fontSize: '12px' }}>Blacklisted plates driving through the entry point will automatically trigger sound sirens here.</p>
          </div>
        ) : (
          alerts.map((alert) => {
            return (
              <div 
                key={alert.id}
                className="glass-panel pulse-glow-red"
                style={{ 
                  padding: '20px', 
                  display: 'grid', 
                  gridTemplateColumns: '80px 1fr auto', 
                  gap: '20px', 
                  alignItems: 'center',
                  background: 'rgba(244,63,94,0.03)',
                  borderColor: 'rgba(244,63,94,0.2)'
                }}
              >
                
                {/* Warning icon badge */}
                <div style={{ width: '60px', height: '60px', borderRadius: '12px', background: 'rgba(244,63,94,0.08)', border: '1px solid var(--accent-magenta)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldAlert size={28} className="neon-text-magenta" />
                </div>

                {/* Details */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <h3 className="neon-text-magenta" style={{ fontSize: '18px', fontWeight: '800', fontFamily: 'monospace' }}>
                      {alert.plate_no}
                    </h3>
                    <span style={{ fontSize: '10px', background: 'var(--accent-magenta)', color: '#fff', fontWeight: '700', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                      {alert.alert_level} Threat
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}>
                    {alert.reason}
                  </p>
                  
                  {/* Scanned Timestamp */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                    <Calendar size={12} />
                    <span>Detection scan logged: {new Date(alert.timestamp).toLocaleString()}</span>
                  </div>
                </div>

                {/* Alarm Status Badge */}
                <div style={{ textAlign: 'right' }}>
                  <span className="neon-text-magenta" style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Gate Locked
                  </span>
                </div>

              </div>
            )
          })
        )}
      </div>

    </div>
  )
}

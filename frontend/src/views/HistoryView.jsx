import React, { useState, useEffect } from 'react'
import { Search, RotateCcw, Calendar, Hourglass, Landmark } from 'lucide-react'

export default function HistoryView({ isServerOffline }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [logs, setLogs] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  // Fetch history from backend
  const fetchLogs = async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/vehicles/search?q=${searchQuery}`)
      if (res.ok) {
        const data = await res.json()
        setLogs(data)
      }
    } catch (e) {
      console.error("Error fetching vehicle logs:", e)
      // Provide high-quality offline fallback mock logs if backend is initializing
      if (logs.length === 0) {
        setLogs([
          { id: 1, plate_no: 'DL3CAY7788', company: 'Mercedes-Benz', model: 'E-Class', color: 'Black', entry_time: new Date(Date.now() - 3600000 * 2).toISOString(), exit_time: null, duration: 2.0, charges: 100.0, status: 'PARKED', slot_number: 'A4' },
          { id: 2, plate_no: 'MH12GP9912', company: 'Maruti Suzuki', model: 'Swift', color: 'Red', entry_time: new Date(Date.now() - 3600000 * 5).toISOString(), exit_time: new Date(Date.now() - 3600000 * 4).toISOString(), duration: 1.0, charges: 50.0, status: 'EXITED', slot_number: null },
          { id: 3, plate_no: 'KA03MM4556', company: 'Toyota', model: 'Fortuner', color: 'White', entry_time: new Date(Date.now() - 3600000 * 8).toISOString(), exit_time: null, duration: 8.0, charges: 400.0, status: 'PARKED', slot_number: 'B2' },
          { id: 4, plate_no: 'HR26CL0099', company: 'BMW', model: '3 Series', color: 'Blue', entry_time: new Date(Date.now() - 3600000 * 24).toISOString(), exit_time: new Date(Date.now() - 3600000 * 20).toISOString(), duration: 4.0, charges: 200.0, status: 'EXITED', slot_number: null }
        ])
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [searchQuery])

  // Highlights matching query text in vehicle properties
  const highlightMatch = (text, q) => {
    if (!text) return ''
    if (!q) return <span>{text}</span>
    const parts = text.split(new RegExp(`(${q})`, 'gi'))
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === q.toLowerCase() 
            ? <mark key={i} style={{ background: 'var(--accent-cyan)', color: '#080a0f', borderRadius: '2px', padding: '0 2px' }}>{part}</mark> 
            : part
        )}
      </span>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* View Header */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>
          Parking <span className="neon-text-cyan">Logs</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Chronological index of all vehicle transactions scanned via optical AI cameras.
        </p>
      </div>

      {/* Control panel: Search filter */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        
        {/* Search input */}
        <div style={{ position: 'relative', flexGrow: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text"
            placeholder="Search by license plate, brand, model, color..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.2)',
              border: '1px solid var(--panel-border)',
              borderRadius: '8px',
              padding: '12px 16px 12px 48px',
              color: 'var(--text-primary)',
              fontFamily: 'inherit',
              fontSize: '14px',
              outline: 'none',
              transition: 'var(--transition-smooth)'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent-cyan)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--panel-border)'}
          />
        </div>

        {/* Refresh button */}
        <button 
          onClick={fetchLogs}
          className="cyber-button"
          style={{ height: '45px', flexShrink: 0 }}
        >
          <RotateCcw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Logs Table */}
      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--panel-border)', background: 'rgba(255,255,255,0.01)' }}>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>License Plate</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Brand & Model</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Color</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Entry Time</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Exit Time</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Status</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Duration</th>
              <th style={{ padding: '16px 20px', color: 'var(--text-muted)', fontWeight: '600' }}>Billing Charges</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div className="pulse-glow-cyan" style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent-cyan)', margin: '0 auto 10px auto' }}></div>
                  Scanning databases...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No vehicle transactions matching query found.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const isParked = log.status === 'PARKED'
                return (
                  <tr 
                    key={log.id} 
                    style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', transition: 'background 0.2s' }}
                    className="table-row-hover"
                  >
                    {/* Plate */}
                    <td style={{ padding: '16px 20px', fontFamily: 'monospace', fontWeight: '800', letterSpacing: '0.5px' }} className="neon-text-cyan">
                      {highlightMatch(log.plate_no, searchQuery)}
                    </td>
                    
                    {/* Brand */}
                    <td style={{ padding: '16px 20px', fontWeight: '500' }}>
                      {highlightMatch(log.company, searchQuery)} {highlightMatch(log.model, searchQuery)}
                    </td>
                    
                    {/* Color */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: log.color ? log.color.toLowerCase() === 'white' ? '#fff' : log.color.toLowerCase() === 'black' ? '#111' : log.color.toLowerCase() : '#777', border: '1px solid rgba(255,255,255,0.2)' }}></span>
                        {highlightMatch(log.color, searchQuery)}
                      </div>
                    </td>
                    
                    {/* Entry Time */}
                    <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={13} style={{ opacity: 0.5 }} />
                        {new Date(log.entry_time).toLocaleString()}
                      </div>
                    </td>
                    
                    {/* Exit Time */}
                    <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                      {log.exit_time ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Calendar size={13} style={{ opacity: 0.5 }} />
                          {new Date(log.exit_time).toLocaleString()}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>—</span>
                      )}
                    </td>
                    
                    {/* Status badge */}
                    <td style={{ padding: '16px 20px' }}>
                      <span 
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          background: isParked ? 'rgba(0, 230, 118, 0.08)' : 'rgba(168, 85, 247, 0.08)',
                          color: isParked ? 'var(--accent-green)' : 'var(--accent-purple)',
                          border: `1px solid ${isParked ? 'rgba(0, 230, 118, 0.15)' : 'rgba(168, 85, 247, 0.15)'}`,
                          boxShadow: isParked ? '0 0 8px rgba(0, 230, 118, 0.05)' : 'none'
                        }}
                      >
                        {log.status} {log.slot_number ? `(${log.slot_number})` : ''}
                      </span>
                    </td>
                    
                    {/* Duration */}
                    <td style={{ padding: '16px 20px', color: 'var(--text-secondary)' }}>
                      {log.duration ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Hourglass size={13} style={{ opacity: 0.5 }} />
                          {log.duration} hrs
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>In progress</span>
                      )}
                    </td>
                    
                    {/* Charges */}
                    <td style={{ padding: '16px 20px', fontWeight: '700', fontSize: '15px' }}>
                      {log.charges ? (
                        <span style={{ color: 'var(--accent-purple)' }}>₹{log.charges}</span>
                      ) : isParked ? (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 'normal' }}>Accruing...</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>—</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}

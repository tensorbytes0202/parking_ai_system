import React from 'react'
import { Eye, ShieldAlert, Sparkles, AlertTriangle } from 'lucide-react'

export default function LiveFeed({ lastEvent, isServerOffline }) {
  // If the server is offline (e.g. before launching main.py) we provide a friendly alert
  const streamUrl = isServerOffline ? null : '/api/camera/stream'

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', minHeight: '380px' }}>
      
      {/* CCTV Monitor Panel */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Eye size={16} className="neon-text-cyan" />
            <h3 style={{ fontSize: '15px', fontWeight: '600' }}>GATEWAY_01 CCTV FEED</h3>
          </div>
          <span style={{ fontSize: '12px', background: 'rgba(0, 229, 255, 0.1)', border: '1px solid rgba(0, 229, 255, 0.2)', padding: '2px 8px', borderRadius: '4px', color: 'var(--accent-cyan)' }}>
            AI INFERENCE ACTIVE
          </span>
        </div>

        {/* Video Canvas Container */}
        <div style={{ background: '#07090d', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', flexGrow: 1, overflow: 'hidden', minHeight: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          
          {streamUrl ? (
            <img 
              src={streamUrl} 
              alt="AI Parking Feed" 
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => {
                // If stream breaks, show loading graphics
                e.target.style.display = 'none'
                const parent = e.target.parentElement
                const placeholder = parent.querySelector('.feed-error-placeholder')
                if (placeholder) placeholder.style.display = 'flex'
              }}
            />
          ) : null}

          {/* Placeholder for local testing without active server */}
          <div 
            className="feed-error-placeholder"
            style={{ 
              display: !streamUrl ? 'flex' : 'none', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '12px',
              color: 'var(--text-muted)',
              padding: '40px',
              textAlign: 'center',
              width: '100%',
              height: '100%'
            }}
          >
            <div className="pulse-glow-cyan" style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(0, 229, 255, 0.05)', border: '1px solid var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={28} className="neon-text-cyan" />
            </div>
            <div>
              <p style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px' }}>Waiting for Camera Stream Connection...</p>
              <p style={{ fontSize: '12px', marginTop: '4px', maxWidth: '320px' }}>FastAPI camera server is initializing. Keep this tab open; it will bind automatically when launched.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry Radar Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={16} className="neon-text-cyan" />
          AI TELEMETRY FEED
        </h3>

        {lastEvent ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
            
            {/* Event Header */}
            <div 
              style={{ 
                padding: '12px', 
                borderRadius: '8px', 
                background: lastEvent.is_blacklist ? 'rgba(244,63,94,0.1)' : 'rgba(0,230,118,0.1)', 
                border: `1px solid ${lastEvent.is_blacklist ? 'var(--accent-magenta)' : 'var(--accent-green)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ fontWeight: '700', fontSize: '13px', textTransform: 'uppercase', color: lastEvent.is_blacklist ? 'var(--accent-magenta)' : 'var(--accent-green)' }}>
                CAR {lastEvent.action.toUpperCase()}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {new Date(lastEvent.timestamp).toLocaleTimeString()}
              </span>
            </div>

            {/* Vehicle Details */}
            <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>License Plate:</span>
                <span className="neon-text-cyan" style={{ fontWeight: '800', fontFamily: 'monospace', fontSize: '15px' }}>{lastEvent.plate_no}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Brand / Model:</span>
                <span style={{ fontWeight: '500' }}>{lastEvent.company} {lastEvent.model}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Dominant Color:</span>
                <span style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: lastEvent.color.toLowerCase() === 'white' ? '#fff' : lastEvent.color.toLowerCase() === 'black' ? '#111' : lastEvent.color.toLowerCase(), border: '1px solid rgba(255,255,255,0.2)' }}></span>
                  {lastEvent.color}
                </span>
              </div>
              {lastEvent.slot && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Assigned Slot:</span>
                  <span className="neon-text-cyan" style={{ fontWeight: '700' }}>{lastEvent.slot}</span>
                </div>
              )}
              {lastEvent.action === 'exit' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Duration Parked:</span>
                    <span style={{ fontWeight: '500' }}>{lastEvent.duration} hrs</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Charges Billed:</span>
                    <span style={{ fontWeight: '700', color: 'var(--accent-purple)' }}>₹{lastEvent.charges}</span>
                  </div>
                </>
              )}
            </div>

            {/* Blacklist flag alert if active */}
            {lastEvent.is_blacklist && (
              <div className="pulse-glow-red" style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid var(--accent-magenta)', borderRadius: '10px', padding: '12px', display: 'flex', gap: '10px', fontSize: '12px' }}>
                <ShieldAlert size={28} style={{ color: 'var(--accent-magenta)', flexShrink: 0 }} />
                <div>
                  <h4 style={{ color: 'var(--accent-magenta)', fontWeight: '700', fontSize: '13px', marginBottom: '2px' }}>FLAGGED SUSPECT</h4>
                  <p style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{lastEvent.reason}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', border: '1px dashed rgba(255,255,255,0.06)', borderRadius: '10px', padding: '20px', textAlign: 'center' }}>
            <HelpCircleIcon size={24} style={{ marginBottom: '8px', opacity: 0.5 }} />
            <p style={{ fontSize: '12px' }}>No events logged yet in current session.</p>
            <p style={{ fontSize: '10px', marginTop: '4px' }}>Active gateway triggers will append telemetry details here dynamically.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function HelpCircleIcon({ size, style }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}

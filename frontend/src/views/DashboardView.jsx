import React from 'react'
import QuickStats from '../components/QuickStats'
import LiveFeed from '../components/LiveFeed'
import SlotsGrid from '../components/SlotsGrid'
import { Sparkles, ArrowRight } from 'lucide-react'

export default function DashboardView({ stats, lastEvent, isServerOffline, setView }) {
  const { slots = { total: 24, occupied: 0, layout: [] }, metrics = { revenue: 0, entries_today: 0, alerts_count: 0 }, charts = { hourly: [], colors: [], brands: [] } } = stats

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Welcome Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>
            Gateway <span className="neon-text-cyan">Dashboard</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Real-time optical AI analytics and vehicle security tracking panel.
          </p>
        </div>
        
        {isServerOffline && (
          <div className="pulse-glow-red" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid var(--accent-magenta)', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-magenta)' }}></span>
            <span style={{ fontWeight: '600', color: 'var(--accent-magenta)' }}>FASTAPI SERVER OFFLINE</span>
          </div>
        )}
      </div>

      {/* Quick Statistics Cards */}
      <QuickStats
        occupied={slots.occupied}
        total={slots.total}
        revenue={metrics.revenue}
        alertsCount={metrics.alerts_count}
      />

      {/* Central Screen: Live Camera and Telemetry */}
      <LiveFeed 
        lastEvent={lastEvent}
        isServerOffline={isServerOffline}
      />

      {/* Bottom Layout: Slots Map & Custom Analytics Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '20px' }}>
        
        {/* Physical Grid Map */}
        <SlotsGrid slots={slots.layout} />

        {/* Dynamic Custom Analytics Panel */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} className="neon-text-cyan" />
            <h3 style={{ fontSize: '15px', fontWeight: '600' }}>AI SYSTEM DEMOGRAPHICS</h3>
          </div>

          {/* Brands breakdown (custom responsive bar list) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1 }}>
            <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Frequent Vehicle Brands
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(charts.brands.length > 0 ? charts.brands : [
                { brand: 'Toyota', count: 12 },
                { brand: 'Maruti Suzuki', count: 9 },
                { brand: 'Hyundai', count: 6 },
                { brand: 'BMW', count: 4 },
                { brand: 'Tata', count: 3 }
              ]).map((item, index) => {
                const maxVal = Math.max(...(charts.brands.length > 0 ? charts.brands.map(b => b.count) : [12]))
                const pct = (item.count / maxVal) * 100
                const colors = ['var(--accent-cyan)', 'var(--accent-purple)', 'var(--accent-green)', 'var(--accent-amber)', 'var(--text-secondary)']
                const barColor = colors[index % colors.length]
                
                return (
                  <div key={item.brand} style={{ fontSize: '13px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '500' }}>{item.brand}</span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>{item.count} cars</span>
                    </div>
                    {/* Glowing bar */}
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: barColor, boxShadow: `0 0 10px ${barColor}aa`, borderRadius: '10px', transition: 'width 1s ease-out' }}></div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Color demographic tags */}
            <div style={{ marginTop: '16px' }}>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                Color Breakdown
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(charts.colors.length > 0 ? charts.colors : [
                  { color: 'White', count: 15 },
                  { color: 'Black', count: 10 },
                  { color: 'Red', count: 6 },
                  { color: 'Grey', count: 5 },
                  { color: 'Blue', count: 4 }
                ]).map((item) => {
                  return (
                    <span 
                      key={item.color}
                      className="glass-panel" 
                      style={{ 
                        fontSize: '11px', 
                        padding: '4px 10px', 
                        borderRadius: '20px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px',
                        background: 'rgba(255,255,255,0.03)',
                        borderColor: 'rgba(255,255,255,0.08)'
                      }}
                    >
                      <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: item.color.toLowerCase() === 'white' ? '#fff' : item.color.toLowerCase() === 'black' ? '#111' : item.color.toLowerCase(), border: '1px solid rgba(255,255,255,0.2)' }}></span>
                      <span style={{ fontWeight: '600' }}>{item.color}</span>
                      <span style={{ color: 'var(--text-muted)' }}>({item.count})</span>
                    </span>
                  )
                })}
              </div>
            </div>
            
            {/* View history shortcut */}
            <button 
              onClick={() => setView('history')}
              className="cyber-button-cyan"
              style={{ 
                marginTop: 'auto',
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                border: 'none',
                fontFamily: 'inherit',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '13px'
              }}
            >
              <span>Explore Detailed Logs</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

      </div>

    </div>
  )
}

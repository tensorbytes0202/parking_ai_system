import React from 'react'
import { LayoutDashboard, History, Bell, ShieldAlert, Sparkles, Car } from 'lucide-react'

export default function Sidebar({ currentView, setView, alertsCount }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'history', name: 'Parking History', icon: History },
    { id: 'alerts', name: 'Security Threats', icon: ShieldAlert, badge: alertsCount }
  ]

  return (
    <div className="sidebar-panel glass-panel" style={{ height: 'calc(100vh - 40px)', margin: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', padding: '24px 16px' }}>
      
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', paddingLeft: '8px' }}>
        <div style={{ background: 'var(--accent-cyan-glow)', border: '1px solid var(--accent-cyan)', borderRadius: '10px', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px var(--accent-cyan-glow)' }}>
          <Car size={22} className="neon-text-cyan" />
        </div>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '700', letterSpacing: '-0.5px' }}>
            PARK<span className="neon-text-cyan">AI</span>
          </h2>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: '600' }}>Surveillance</span>
        </div>
      </div>

      {/* Menu Links */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`sidebar-link ${currentView === item.id ? 'active' : ''}`}
              style={{ border: 'none', background: 'transparent', textAlign: 'left', width: '100%' }}
            >
              <Icon size={18} />
              <span style={{ flexGrow: 1 }}>{item.name}</span>
              {item.badge > 0 && (
                <span className="pulse-glow-red" style={{ background: 'var(--accent-magenta)', color: '#fff', fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '20px', textShadow: 'none' }}>
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* System Status Footer */}
      <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '12px', fontSize: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-green)', boxShadow: '0 0 8px var(--accent-green)' }}></span>
          <span style={{ fontWeight: '500' }}>AI ENGINE ACTIVE</span>
        </div>
        <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Sparkles size={12} className="neon-text-cyan" />
          <span>V8 Bounding Models</span>
        </div>
      </div>
    </div>
  )
}

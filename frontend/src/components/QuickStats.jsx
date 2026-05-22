import React from 'react'
import { Car, Landmark, Lock, HelpCircle } from 'lucide-react'

export default function QuickStats({ occupied, total, revenue, alertsCount }) {
  const stats = [
    {
      title: 'Occupied Capacity',
      value: `${occupied}/${total}`,
      subtitle: `${Math.round((occupied / (total || 1)) * 100)}% capacity filled`,
      icon: Car,
      color: 'var(--accent-cyan)',
      glow: 'var(--accent-cyan-glow)'
    },
    {
      title: 'Available Bays',
      value: `${total - occupied}`,
      subtitle: 'Open parking slots',
      icon: HelpCircle,
      color: 'var(--accent-green)',
      glow: 'var(--accent-green-glow)'
    },
    {
      title: 'Collected Revenue',
      value: `₹${revenue}`,
      subtitle: 'Dynamic hours tariff billing',
      icon: Landmark,
      color: 'var(--accent-purple)',
      glow: 'var(--accent-purple-glow)'
    },
    {
      title: 'Flagged Threats',
      value: alertsCount,
      subtitle: 'Blacklisted plates tracked',
      icon: Lock,
      color: 'var(--accent-magenta)',
      glow: 'var(--accent-magenta-glow)',
      isDanger: alertsCount > 0
    }
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
      {stats.map((stat, idx) => {
        const Icon = stat.icon
        return (
          <div
            key={idx}
            className={`glass-panel ${stat.isDanger ? 'pulse-glow-red' : 'glass-panel-cyan'}`}
            style={{
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}
          >
            <div>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {stat.title}
              </span>
              <h2 style={{ fontSize: '28px', fontWeight: '800', margin: '4px 0 2px 0', color: stat.color, textShadow: `0 0 10px ${stat.glow}` }}>
                {stat.value}
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {stat.subtitle}
              </span>
            </div>
            
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: `rgba(${stat.isDanger ? '244,63,94' : '255,255,255'}, 0.05)`,
                border: `1px solid ${stat.color}33`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 15px ${stat.glow}15`
              }}
            >
              <Icon size={22} style={{ color: stat.color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

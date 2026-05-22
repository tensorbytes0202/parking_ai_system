import React from 'react'
import { Landmark } from 'lucide-react'

export default function SlotsGrid({ slots }) {
  // Sort slots into rows for A and B sections
  const sectionA = slots.filter(s => s.slot_number.startsWith('A'))
  const sectionB = slots.filter(s => s.slot_number.startsWith('B'))

  const renderSection = (sectionSlots, name) => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h4 style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-cyan)' }}></span>
          Section {name} Bays
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '10px' }}>
          {sectionSlots.map((slot) => {
            const isOccupied = slot.status === 'OCCUPIED'
            return (
              <div
                key={slot.slot_number}
                className="glass-panel"
                style={{
                  height: '75px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isOccupied ? 'rgba(244,63,94,0.03)' : 'rgba(0,230,118,0.03)',
                  borderColor: isOccupied ? 'rgba(244,63,94,0.15)' : 'rgba(0,230,118,0.15)',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'default',
                  transition: 'var(--transition-smooth)'
                }}
              >
                {/* Status Indicator Bar */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: isOccupied ? 'var(--accent-magenta)' : 'var(--accent-green)', boxShadow: isOccupied ? '0 2px 10px var(--accent-magenta)' : '0 2px 10px var(--accent-green)' }} />

                <span style={{ fontSize: '14px', fontWeight: '800', color: isOccupied ? 'var(--accent-magenta)' : 'var(--accent-green)', letterSpacing: '-0.3px' }}>
                  {slot.slot_number}
                </span>
                
                {isOccupied ? (
                  <span style={{ fontSize: '9px', fontWeight: '700', fontFamily: 'monospace', color: 'var(--text-primary)', marginTop: '4px', background: 'rgba(255,255,255,0.05)', padding: '2px 4px', borderRadius: '3px' }}>
                    {slot.plate_no}
                  </span>
                ) : (
                  <span style={{ fontSize: '8px', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '4px' }}>
                    Available
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Landmark size={18} className="neon-text-cyan" />
        <h3 style={{ fontSize: '15px', fontWeight: '600' }}>LOT OCCUPANCY MAP</h3>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        {renderSection(sectionA, 'A')}
        {renderSection(sectionB, 'B')}
      </div>
    </div>
  )
}

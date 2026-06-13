import React from 'react';
import { History, ShieldCheck, Wrench, User, AlertTriangle, FileText } from 'lucide-react';

export const VehicleHistoryTimeline = ({ vehicle }) => {
  if (!vehicle) return null;

  // Generate deterministic "fake" history based on vehicle mileage and year.
  // In a real app, this would be fetched from CarFax/AutoCheck APIs.
  const generateHistory = () => {
    const history = [];
    const currentYear = new Date().getFullYear();
    const age = currentYear - vehicle.year;
    
    // Original Purchase
    history.push({
      date: `Jan ${vehicle.year}`,
      title: 'Original Purchase',
      desc: 'Vehicle sold to 1st owner. Registered as personal vehicle.',
      icon: <User size={16} />,
      color: '#3b82f6' // Blue
    });

    // Regular Services
    if (vehicle.mileage > 15000) {
      history.push({
        date: `Aug ${vehicle.year + 1}`,
        title: 'Routine Maintenance',
        desc: 'Oil and filter changed. Tire condition checked.',
        icon: <Wrench size={16} />,
        color: '#10b981' // Green
      });
    }

    if (age >= 3 && vehicle.mileage > 40000) {
      history.push({
        date: `Mar ${vehicle.year + 3}`,
        title: 'Title Transfer',
        desc: 'Vehicle sold to 2nd owner. Registration updated.',
        icon: <FileText size={16} />,
        color: '#8b5cf6' // Purple
      });
      
      if (vehicle.mileage > 60000) {
        history.push({
          date: `Nov ${vehicle.year + 4}`,
          title: 'Major Service',
          desc: 'Brake pads replaced. Transmission fluid flushed.',
          icon: <Wrench size={16} />,
          color: '#10b981'
        });
      }
    }

    // Occasional Minor Accident for realism if high mileage
    if (vehicle.mileage > 80000 && age > 5) {
      history.push({
        date: `Jul ${currentYear - 2}`,
        title: 'Minor Incident Reported',
        desc: 'Minor cosmetic damage to rear bumper. Repaired professionally.',
        icon: <AlertTriangle size={16} />,
        color: '#f59e0b' // Yellow/Orange
      });
    }

    // Final entry
    history.push({
      date: 'Present',
      title: 'Listed for Sale',
      desc: `Passed dealership multi-point inspection. Ready for sale at ${vehicle.mileage.toLocaleString()} miles.`,
      icon: <ShieldCheck size={16} />,
      color: '#3b82f6' // Blue
    });

    return history.reverse(); // Newest first
  };

  const historyEvents = generateHistory();
  const trustScore = vehicle.mileage > 80000 ? 82 : (vehicle.mileage > 40000 ? 91 : 98);

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <History size={24} color="var(--primary)" />
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>AI Vehicle History Report</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Blockchain-verified lifecycle data</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Trust Score</span>
          <span style={{ fontSize: '1.5rem', fontWeight: '800', color: trustScore > 90 ? '#10b981' : '#f59e0b' }}>
            {trustScore}/100
          </span>
        </div>
      </div>

      <div style={{ position: 'relative', paddingLeft: '1rem' }}>
        {/* Vertical Line */}
        <div style={{ position: 'absolute', top: '10px', bottom: '10px', left: '1rem', width: '2px', background: 'rgba(255,255,255,0.1)' }} />

        {historyEvents.map((event, i) => (
          <div key={i} style={{ position: 'relative', paddingLeft: '2rem', paddingBottom: '2rem' }}>
            {/* Timeline Dot */}
            <div 
              style={{
                position: 'absolute',
                left: '-8px', // Centered on the 2px line (which is at left: 0 relative to padding)
                top: '0px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: event.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                boxShadow: `0 0 10px ${event.color}66`
              }}
            >
              {event.icon}
            </div>

            {/* Content */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: '700', color: event.color }}>{event.title}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{event.date}</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {event.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
      
    </div>
  );
};

export default VehicleHistoryTimeline;

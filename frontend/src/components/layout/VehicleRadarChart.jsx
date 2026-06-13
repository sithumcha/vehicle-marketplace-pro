import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const VehicleRadarChart = ({ vehicles }) => {
  if (!vehicles || vehicles.length === 0) return null;

  // Colors for the vehicles
  const colors = ['#f59e0b', '#3b82f6', '#10b981'];

  // Normalization helper
  const normalize = (val, min, max, inverse = false) => {
    if (max === min) return 50; // default middle if all same
    const ratio = (val - min) / (max - min);
    return Math.round((inverse ? 1 - ratio : ratio) * 100);
  };

  // Extract min/max for real data
  const prices = vehicles.map(v => v.price || 0);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const mileages = vehicles.map(v => v.mileage || 0);
  const minMileage = Math.min(...mileages);
  const maxMileage = Math.max(...mileages);

  const years = vehicles.map(v => v.year || 2000);
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);

  // Derive "Efficiency" and "Practicality" based on heuristics for visual flair
  const getEfficiency = (v) => {
    if (v.fuelType === 'Electric') return 100;
    if (v.fuelType === 'Hybrid') return 80;
    return 40;
  };

  const getPracticality = (v) => {
    if (v.bodyType === 'SUV' || v.bodyType === 'Van') return 100;
    if (v.bodyType === 'Sedan' || v.bodyType === 'Wagon') return 75;
    return 30; // Coupe, Convertible
  };

  // Build the data array
  const radarData = [
    { subject: 'Value (Price)' },
    { subject: 'Condition (Mileage)' },
    { subject: 'Modernity (Year)' },
    { subject: 'Efficiency' },
    { subject: 'Practicality' }
  ];

  radarData.forEach((metric, index) => {
    vehicles.forEach((veh, vIdx) => {
      const vKey = veh.title; // Using title as key
      if (index === 0) {
        metric[vKey] = normalize(veh.price, minPrice, maxPrice, true) || 10; // Inverse
      } else if (index === 1) {
        metric[vKey] = normalize(veh.mileage, minMileage, maxMileage, true) || 10; // Inverse
      } else if (index === 2) {
        metric[vKey] = normalize(veh.year, minYear, maxYear, false) || 10; // Direct
      } else if (index === 3) {
        metric[vKey] = getEfficiency(veh);
      } else if (index === 4) {
        metric[vKey] = getPracticality(veh);
      }
    });
  });

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
      <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', textAlign: 'center' }}>Relative Attribute Analysis</h3>
      <div style={{ width: '100%', height: '400px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid var(--border-glass)', borderRadius: '8px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            
            {vehicles.map((veh, idx) => (
              <Radar
                key={veh._id}
                name={veh.title}
                dataKey={veh.title}
                stroke={colors[idx % colors.length]}
                fill={colors[idx % colors.length]}
                fillOpacity={0.3}
              />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default VehicleRadarChart;

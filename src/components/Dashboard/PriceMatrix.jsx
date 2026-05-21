import React, { useState } from 'react';
import { IndianRupee, ArrowUpDown } from 'lucide-react';

export default function PriceMatrix({ stations }) {
  const [sortField, setSortField] = useState('petrol');
  const [sortOrder, setSortOrder] = useState('asc'); // asc or desc

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Sort stations based on active sorting field and order
  const sortedStations = [...stations].sort((a, b) => {
    const rateA = a.prices[sortField];
    const rateB = b.prices[sortField];
    return sortOrder === 'asc' ? rateA - rateB : rateB - rateA;
  });

  return (
    <div className="glass-panel sidebar-panel glow-card-green">
      <h3>
        <IndianRupee size={18} style={{ color: 'var(--accent-cng)' }} /> 
        Fuel Tariff Matrix (Mumbai)
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <table className="price-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Station</th>
              <th onClick={() => handleSort('petrol')} style={{ cursor: 'pointer' }}>
                Petrol <ArrowUpDown size={10} style={{ marginLeft: '4px' }} />
              </th>
              <th onClick={() => handleSort('diesel')} style={{ cursor: 'pointer' }}>
                Diesel <ArrowUpDown size={10} style={{ marginLeft: '4px' }} />
              </th>
              <th onClick={() => handleSort('cng')} style={{ cursor: 'pointer' }}>
                CNG <ArrowUpDown size={10} style={{ marginLeft: '4px' }} />
              </th>
              <th onClick={() => handleSort('ev')} style={{ cursor: 'pointer' }}>
                EV <ArrowUpDown size={10} style={{ marginLeft: '4px' }} />
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedStations.map(station => (
              <tr key={station.id}>
                <td>
                  <div className="matrix-station-name">{station.brand}</div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    {station.name.split('-')[1] || station.name}
                  </span>
                </td>
                <td className="price-badge-matrix" style={{ color: 'var(--accent-petrol)' }}>
                  ₹{station.prices.petrol}
                </td>
                <td className="price-badge-matrix" style={{ color: 'var(--accent-diesel)' }}>
                  ₹{station.prices.diesel}
                </td>
                <td className="price-badge-matrix" style={{ color: 'var(--accent-cng)' }}>
                  ₹{station.prices.cng}
                </td>
                <td className="price-badge-matrix" style={{ color: 'var(--accent-ev)' }}>
                  ₹{station.prices.ev}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '12px', textAlign: 'center' }}>
        * Prices updated live from State pricing indices. Click columns to sort.
      </p>
    </div>
  );
}

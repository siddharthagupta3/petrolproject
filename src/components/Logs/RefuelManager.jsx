import React, { useContext, useState } from 'react';
import { FuelContext } from '../../context/FuelContext';
import { AuthContext } from '../../context/AuthContext';
import { canManageRefuelLogs, canDeleteRefuelLogs } from '../../utils/authPermissions';
import { Search, Download, Plus, Edit2, Trash2, X, ClipboardList } from 'lucide-react';

export default function RefuelManager({ stations: stationsProp, logs: logsProp }) {
  const {
    refuelLogs: allLogs,
    stations: allStations,
    addLog,
    updateLog,
    deleteLog,
    exportLogsToCSV,
    exportLogsToJSON,
  } = useContext(FuelContext);
  const { user } = useContext(AuthContext);

  const stations = stationsProp?.length ? stationsProp : allStations;
  const refuelLogs = logsProp ?? allLogs;
  const canEdit = canManageRefuelLogs(user);

  // States for search and filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [fuelFilter, setFuelFilter] = useState('all');

  // Modal form states
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentLogId, setCurrentLogId] = useState(null);

  const [formState, setFormState] = useState({
    vehicleNo: '',
    stationId: stations[0]?.id || '',
    fuelType: 'petrol',
    liters: '',
    rate: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Calculate rate based on station fuel type selection
  const handleStationOrFuelChange = (updatedFields) => {
    const nextState = { ...formState, ...updatedFields };
    const selectedStation = stations.find(s => s.id === nextState.stationId);
    if (selectedStation) {
      const type = nextState.fuelType.toLowerCase();
      const defaultRate = selectedStation.prices[type] || 100;
      setFormState({
        ...nextState,
        rate: defaultRate.toString()
      });
    } else {
      setFormState(nextState);
    }
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    const firstStation = stations[0];
    const initialRate = firstStation ? firstStation.prices.petrol.toString() : '100';

    setFormState({
      vehicleNo: '',
      stationId: firstStation?.id || '',
      fuelType: 'petrol',
      liters: '',
      rate: initialRate,
      date: new Date().toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (log) => {
    setIsEditing(true);
    setCurrentLogId(log.id);
    setFormState({
      vehicleNo: log.vehicleNo,
      stationId: log.stationId,
      fuelType: log.fuelType,
      liters: log.liters.toString(),
      rate: log.rate.toString(),
      date: log.date
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formState.vehicleNo.trim() || !formState.liters || !formState.rate) {
      alert('Please fill out all refueling transaction details.');
      return;
    }

    if (isEditing) {
      updateLog(currentLogId, formState);
    } else {
      addLog(formState);
    }
    setShowModal(false);
  };

  const handleDelete = (id, vehicle) => {
    if (!canDeleteRefuelLogs(user)) {
      alert('Only station owners/managers can delete refuel logs. Logistics supervisors have read-only access.');
      return;
    }

    const conf = window.confirm(`Confirm secure deletion of fuel log for vehicle: ${vehicle}?`);
    if (conf) {
      deleteLog(id);
    }
  };

  // Filter logs based on search query and fuel type
  const filteredLogs = refuelLogs.filter(log => {
    const matchesSearch = log.vehicleNo.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.stationName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFuel = fuelFilter === 'all' || log.fuelType === fuelFilter;
    return matchesSearch && matchesFuel;
  });

  return (
    <div className="glass-panel logs-card glow-card-cyan" style={{ width: '100%' }}>
      <div className="card-header-actions">
        <h3>
          <ClipboardList size={18} style={{ color: 'var(--accent-diesel)' }} /> 
          {stations.length === 1 ? 'Station refuel log' : 'Refuel log sheet'}
        </h3>
        
        <div className="log-action-buttons">
          <button onClick={exportLogsToCSV} className="btn-outline flex-center" title="Export as CSV sheet">
            <Download size={14} />
            <span>CSV</span>
          </button>
          <button onClick={exportLogsToJSON} className="btn-outline flex-center" title="Export as JSON audit">
            <Download size={14} />
            <span>JSON</span>
          </button>
          {canEdit && (
            <button onClick={handleOpenAddModal} className="btn-premium flex-center">
              <Plus size={14} />
              <span>Log fuel entry</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Row */}
      <div className="log-filters-row">
        <div className="search-box">
          <Search size={16} className="search-icon-inside" />
          <input 
            type="text" 
            placeholder="Search Vehicle No or Pump..." 
            className="form-input search-input-field"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="map-filter-bar">
          <button 
            onClick={() => setFuelFilter('all')} 
            className={`filter-pill ${fuelFilter === 'all' ? 'active' : ''}`}
          >
            All Logs
          </button>
          <button 
            onClick={() => setFuelFilter('petrol')} 
            className={`filter-pill ${fuelFilter === 'petrol' ? 'active pink' : ''}`}
          >
            Petrol
          </button>
          <button 
            onClick={() => setFuelFilter('diesel')} 
            className={`filter-pill ${fuelFilter === 'diesel' ? 'active' : ''}`}
          >
            Diesel
          </button>
          <button 
            onClick={() => setFuelFilter('cng')} 
            className={`filter-pill ${fuelFilter === 'cng' ? 'active green' : ''}`}
          >
            CNG
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="logs-table-wrapper">
        <table className="logs-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Vehicle No</th>
              <th>Fuel Station</th>
              <th>Fuel Type</th>
              <th>Volume</th>
              <th>Rate / L</th>
              <th>Total Cost</th>
              <th>Timestamp</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  No refueling transaction logs matching current filters found.
                </td>
              </tr>
            ) : (
              filteredLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {log.id}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {log.vehicleNo}
                  </td>
                  <td>
                    <div>{log.stationName.split('-')[0]}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {log.stationName.split('-')[1] || ''}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-fuel-type badge-${log.fuelType}`}>
                      {log.fuelType.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {log.liters} {log.fuelType === 'cng' ? 'Kg' : 'L'}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    ₹{log.rate}
                  </td>
                  <td style={{ fontWeight: 800, color: 'var(--accent-diesel)' }}>
                    ₹{log.totalCost}
                  </td>
                  <td>
                    <div>{log.date}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{log.time}</span>
                  </td>
                  <td>
                    {canEdit ? (
                      <div className="table-actions" style={{ justifyContent: 'center' }}>
                        <button
                          onClick={() => handleOpenEditModal(log)}
                          className="btn-icon-only edit-btn"
                          title="Edit log entry"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(log.id, log.vehicleNo)}
                          className="btn-icon-only delete-btn"
                          title="Delete log record"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Read-only</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* CRUD Add/Edit Dialog Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content-box glow-card-cyan">
            <button onClick={() => setShowModal(false)} className="modal-close-btn">
              <X size={18} />
            </button>
            <div className="modal-header">
              <h3>{isEditing ? 'Modify Transaction Log' : 'Create Fuel Transaction'}</h3>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Vehicle Registration No</label>
                <input 
                  type="text" 
                  placeholder="e.g. MH-02-AB-1234" 
                  className="form-input"
                  required
                  value={formState.vehicleNo}
                  onChange={(e) => setFormState({ ...formState, vehicleNo: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Fuel Pump Hub</label>
                  <select 
                    className="form-select"
                    value={formState.stationId}
                    onChange={(e) => handleStationOrFuelChange({ stationId: e.target.value })}
                  >
                    {stations.map(s => (
                      <option key={s.id} value={s.id}>{s.name.split('-')[0]}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Fuel Category</label>
                  <select 
                    className="form-select"
                    value={formState.fuelType}
                    onChange={(e) => handleStationOrFuelChange({ fuelType: e.target.value })}
                  >
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="cng">CNG</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Volume (Liters/Kg)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="e.g. 35.5" 
                    className="form-input"
                    required
                    value={formState.liters}
                    onChange={(e) => setFormState({ ...formState, liters: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Rate per Liter/Kg</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="form-input"
                    required
                    value={formState.rate}
                    onChange={(e) => setFormState({ ...formState, rate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Refueling Date</label>
                <input 
                  type="date" 
                  className="form-input"
                  required
                  value={formState.date}
                  onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                />
              </div>

              <div style={{ marginTop: '16px', background: 'rgba(255, 255, 255, 0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                Estimated Cost: <strong style={{ color: 'var(--accent-diesel)', fontSize: '1rem', float: 'right' }}>
                  ₹{((parseFloat(formState.liters || 0) * parseFloat(formState.rate || 0)) || 0).toFixed(2)}
                </strong>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-premium">
                  {isEditing ? 'Save Changes' : 'Confirm Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

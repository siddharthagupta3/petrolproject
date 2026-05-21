import React, { createContext, useState, useEffect } from 'react';

export const FuelContext = createContext();

// Mock Initial Petrol Pumps (Stations) - Precise Geographic Center of Delhi/Mumbai Area
const INITIAL_STATIONS = [
  {
    id: 'pump-iocl-1',
    name: 'IOCL - Gateway Fuel Hub',
    brand: 'Indian Oil',
    lat: 18.9220,
    lng: 72.8347,
    address: 'Bandra-Worli Sealink Road, Mumbai',
    prices: { petrol: 104.25, diesel: 92.15, cng: 82.50, ev: 12.00 },
    stock: { petrol: 22400, diesel: 18900, cng: 3200, ev: 8 }, // EV represents available fast chargers
    capacities: { petrol: 30000, diesel: 25000, cng: 5000, ev: 12 },
    status: 'Operational'
  },
  {
    id: 'pump-shell-2',
    name: 'Shell - Western Expressway Express',
    brand: 'Shell',
    lat: 19.0760,
    lng: 72.8777,
    address: 'Sahar Road, Near International Airport, Mumbai',
    prices: { petrol: 112.50, diesel: 98.20, cng: 89.90, ev: 15.50 },
    stock: { petrol: 14200, diesel: 11500, cng: 1800, ev: 4 },
    capacities: { petrol: 25000, diesel: 20000, cng: 4000, ev: 6 },
    status: 'Operational'
  },
  {
    id: 'pump-bpcl-3',
    name: 'BPCL - Smart Cyber CNG Station',
    brand: 'Bharat Petroleum',
    lat: 19.1170,
    lng: 72.8631,
    address: 'Andheri East Link Road, Mumbai',
    prices: { petrol: 103.80, diesel: 91.90, cng: 79.99, ev: 10.50 },
    stock: { petrol: 8500, diesel: 9800, cng: 4100, ev: 7 },
    capacities: { petrol: 35000, diesel: 25000, cng: 6000, ev: 8 },
    status: 'Critical Stock' // Trigger status based on stock level
  },
  {
    id: 'pump-hpcl-4',
    name: 'HPCL - Marine Drive Green Points',
    brand: 'HP',
    lat: 18.9430,
    lng: 72.8230,
    address: 'Netaji Subhash Chandra Bose Road, Mumbai',
    prices: { petrol: 104.10, diesel: 92.05, cng: 82.20, ev: 11.20 },
    stock: { petrol: 18000, diesel: 14000, cng: 200, ev: 2 }, // CNG is dangerously low
    capacities: { petrol: 20000, diesel: 18000, cng: 3000, ev: 4 },
    status: 'Operational'
  }
];

// Initial CRUD refueling logs
const INITIAL_LOGS = [
  {
    id: 'log-001',
    vehicleNo: 'MH-02-BY-8832',
    stationId: 'pump-iocl-1',
    stationName: 'IOCL - Gateway Fuel Hub',
    fuelType: 'petrol',
    liters: 45.5,
    rate: 104.25,
    totalCost: 4743.38,
    date: '2026-05-19',
    time: '10:45 AM'
  },
  {
    id: 'log-002',
    vehicleNo: 'MH-12-G-7711',
    stationId: 'pump-shell-2',
    stationName: 'Shell - Western Expressway Express',
    fuelType: 'diesel',
    liters: 120.0,
    rate: 98.20,
    totalCost: 11784.00,
    date: '2026-05-20',
    time: '03:15 PM'
  },
  {
    id: 'log-003',
    vehicleNo: 'MH-03-CNG-1901',
    stationId: 'pump-bpcl-3',
    stationName: 'BPCL - Smart Cyber CNG Station',
    fuelType: 'cng',
    liters: 14.5,
    rate: 79.99,
    totalCost: 1159.86,
    date: '2026-05-21',
    time: '08:30 AM'
  }
];

// Logistics oil replenishment tankers
const INITIAL_TANKERS = [
  {
    id: 'tanker-1',
    name: 'Octane Carrier HP-409',
    capacity: 12000,
    fuelType: 'CNG',
    targetStationId: 'pump-hpcl-4',
    targetStationName: 'HPCL - Marine Drive Green Points',
    status: 'In Transit',
    etaMinutes: 14,
    progressPercent: 35
  },
  {
    id: 'tanker-2',
    name: 'Shell Transporter SH-991',
    capacity: 18000,
    fuelType: 'petrol',
    targetStationId: 'pump-shell-2',
    targetStationName: 'Shell - Western Expressway Express',
    status: 'Decanting', // Replenishing live
    etaMinutes: 0,
    progressPercent: 100
  }
];

export const FuelProvider = ({ children }) => {
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [refuelLogs, setRefuelLogs] = useState(INITIAL_LOGS);
  const [tankers, setTankers] = useState(INITIAL_TANKERS);
  
  // Real-time environmental hazard conditions (Updated dynamically by Live weather hooks)
  const [weatherCondition, setWeatherCondition] = useState({
    temperature: 32,
    windSpeed: 14,
    condition: 'Clear Sky',
    hazardIndex: 12, // Calculated score from 0-100
    safetyStatus: 'SAFE' // SAFE, CAUTION, BLOCKED
  });

  // Simulated real-time consumption cycle (depletes stocks slightly)
  useEffect(() => {
    const interval = setInterval(() => {
      setStations(prevStations =>
        prevStations.map(station => {
          // Slow down depletion for CNG and Petrol
          const petrolBurn = Math.floor(Math.random() * 45) + 5;
          const dieselBurn = Math.floor(Math.random() * 60) + 10;
          const cngBurn = Math.floor(Math.random() * 8) + 1;
          
          const nextPetrol = Math.max(100, station.stock.petrol - petrolBurn);
          const nextDiesel = Math.max(100, station.stock.diesel - dieselBurn);
          const nextCng = Math.max(50, station.stock.cng - cngBurn);
          
          let nextStatus = 'Operational';
          if (nextPetrol < station.capacities.petrol * 0.15 || nextCng < station.capacities.cng * 0.15) {
            nextStatus = 'Critical Stock';
          }

          return {
            ...station,
            stock: {
              ...station.stock,
              petrol: nextPetrol,
              diesel: nextDiesel,
              cng: nextCng
            },
            status: nextStatus
          };
        })
      );
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  // Simulated tanker arrival replenishment cycle
  useEffect(() => {
    const tankerInterval = setInterval(() => {
      setTankers(prevTankers =>
        prevTankers.map(tanker => {
          if (tanker.progressPercent >= 100) {
            // Arrived and decanted, trigger replenishment in target pump!
            setStations(prevStations =>
              prevStations.map(st => {
                if (st.id === tanker.targetStationId) {
                  const fuelLower = tanker.fuelType.toLowerCase();
                  const targetCapacity = st.capacities[fuelLower] || st.capacities.petrol;
                  const currentStock = st.stock[fuelLower] || st.stock.petrol;
                  const refilledStock = Math.min(targetCapacity, currentStock + tanker.capacity);
                  
                  return {
                    ...st,
                    stock: {
                      ...st.stock,
                      [fuelLower]: refilledStock
                    },
                    status: 'Operational'
                  };
                }
                return st;
              })
            );

            // Reset tanker route with a new target or back in transit
            const randomEta = Math.floor(Math.random() * 20) + 15;
            const targetIndex = Math.floor(Math.random() * INITIAL_STATIONS.length);
            const targetSt = INITIAL_STATIONS[targetIndex];
            const fuels = ['Petrol', 'Diesel', 'CNG'];
            const randomFuel = fuels[Math.floor(Math.random() * fuels.length)];

            return {
              ...tanker,
              etaMinutes: randomEta,
              progressPercent: 0,
              fuelType: randomFuel,
              targetStationId: targetSt.id,
              targetStationName: targetSt.name,
              status: 'In Transit'
            };
          } else {
            // Travel forward
            const step = Math.floor(Math.random() * 12) + 4;
            const nextProgress = Math.min(100, tanker.progressPercent + step);
            const nextEta = Math.max(0, Math.floor(tanker.etaMinutes * (1 - nextProgress / 100)));
            return {
              ...tanker,
              progressPercent: nextProgress,
              etaMinutes: nextEta,
              status: nextProgress >= 100 ? 'Decanting' : 'In Transit'
            };
          }
        })
      );
    }, 15000);

    return () => clearInterval(tankerInterval);
  }, []);

  // CRUD API Actions

  const addLog = (newLog) => {
    const station = stations.find(s => s.id === newLog.stationId) || stations[0];
    const litersNum = parseFloat(newLog.liters);
    const rateNum = parseFloat(newLog.rate);
    const cost = parseFloat((litersNum * rateNum).toFixed(2));
    
    const formattedLog = {
      id: `log-${Date.now().toString().slice(-4)}`,
      vehicleNo: newLog.vehicleNo.toUpperCase(),
      stationId: newLog.stationId,
      stationName: station.name,
      fuelType: newLog.fuelType,
      liters: litersNum,
      rate: rateNum,
      totalCost: cost,
      date: newLog.date || new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    setRefuelLogs(prev => [formattedLog, ...prev]);

    // Deplete fuel stock at the station automatically! Shows complete system integration
    setStations(prevStations =>
      prevStations.map(st => {
        if (st.id === newLog.stationId) {
          const type = newLog.fuelType.toLowerCase();
          const nextStock = Math.max(50, st.stock[type] - litersNum);
          return {
            ...st,
            stock: {
              ...st.stock,
              [type]: nextStock
            }
          };
        }
        return st;
      })
    );
  };

  const updateLog = (id, updatedFields) => {
    setRefuelLogs(prev =>
      prev.map(log => {
        if (log.id === id) {
          const litersNum = parseFloat(updatedFields.liters || log.liters);
          const rateNum = parseFloat(updatedFields.rate || log.rate);
          const cost = parseFloat((litersNum * rateNum).toFixed(2));
          const station = stations.find(s => s.id === updatedFields.stationId) || stations[0];

          return {
            ...log,
            ...updatedFields,
            vehicleNo: (updatedFields.vehicleNo || log.vehicleNo).toUpperCase(),
            stationName: station.name,
            liters: litersNum,
            rate: rateNum,
            totalCost: cost
          };
        }
        return log;
      })
    );
  };

  const deleteLog = (id) => {
    setRefuelLogs(prev => prev.filter(log => log.id !== id));
  };

  // CSV Report Generator
  const exportLogsToCSV = () => {
    const headers = ['Log ID,Vehicle No,Station,Fuel Type,Liters (L/Kg),Rate (INR),Total Cost (INR),Date,Time'];
    const rows = refuelLogs.map(l => 
      `"${l.id}","${l.vehicleNo}","${l.stationName}","${l.fuelType.toUpperCase()}",${l.liters},${l.rate},${l.totalCost},"${l.date}","${l.time}"`
    );
    const content = [headers, ...rows].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Fuel_Transactions_Audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Report Generator
  const exportLogsToJSON = () => {
    const content = JSON.stringify(refuelLogs, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Fuel_Transactions_Report_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fast Trigger stock decant by supervisor
  const forceRefillStation = (stationId, fuelType) => {
    setStations(prev =>
      prev.map(st => {
        if (st.id === stationId) {
          const type = fuelType.toLowerCase();
          return {
            ...st,
            stock: {
              ...st.stock,
              [type]: st.capacities[type]
            },
            status: 'Operational'
          };
        }
        return st;
      })
    );
  };

  return (
    <FuelContext.Provider
      value={{
        stations,
        refuelLogs,
        tankers,
        weatherCondition,
        setWeatherCondition,
        addLog,
        updateLog,
        deleteLog,
        exportLogsToCSV,
        exportLogsToJSON,
        forceRefillStation
      }}
    >
      {children}
    </FuelContext.Provider>
  );
};

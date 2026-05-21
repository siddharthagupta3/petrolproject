import React from 'react';
import PumpLocator from '../Consumer/PumpLocator';

/** Dedicated full-page petrol pump locator — separate UI from dashboard */
export default function FindPumpPage({ stations }) {
  return <PumpLocator stations={stations} autoLocate />;
}

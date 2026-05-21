const GEO_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 20000,
  maximumAge: 0,
};

function positionErrorMessage(error) {
  switch (error?.code) {
    case 1:
      return 'Location is blocked. Click the lock icon in your browser address bar, set Location to Allow, then try again.';
    case 2:
      return 'Your position could not be determined. Turn on GPS or Wi‑Fi and try again.';
    case 3:
      return 'Location request timed out. Check your connection and try again.';
    default:
      return 'Could not get your current location. Please allow location access.';
  }
}

/** Real device GPS only — no default/fallback coordinates. */
export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Your browser does not support geolocation.'));
      return;
    }

    if (!window.isSecureContext) {
      reject(
        new Error(
          'Location only works on secure sites (https or localhost). Do not open the app over plain http.'
        )
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => reject(new Error(positionErrorMessage(err))),
      GEO_OPTIONS
    );
  });
}

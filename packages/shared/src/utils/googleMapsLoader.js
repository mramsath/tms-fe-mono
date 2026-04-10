const GOOGLE_MAPS_API_KEY = 'AIzaSyCWELy-JPFX3UzXa7ubnrFr_vXVuc0UzQU';

let loadPromise = null;

export function loadGoogleMapsAPI() {
  if (loadPromise) {
    return loadPromise;
  }

  // Always load with all libraries to avoid conflicts
  const libraries = 'places,drawing';
  const apiUrl = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=${libraries}`;

  if (
    window.google &&
    window.google.maps &&
    window.google.maps.places &&
    window.google.maps.drawing
  ) {
    return Promise.resolve();
  }

  loadPromise = new Promise((resolve, reject) => {
    // Remove any existing scripts to prevent conflicts
    const existingScripts = document.querySelectorAll(
      'script[src*="maps.googleapis.com"]'
    );
    existingScripts.forEach((script) => script.remove());

    const script = document.createElement('script');
    script.src = apiUrl;
    script.async = true;
    script.onload = () => {
      // Ensure all libraries are loaded before resolving
      if (
        window.google &&
        window.google.maps &&
        window.google.maps.places &&
        window.google.maps.drawing
      ) {
        resolve();
      } else {
        reject(new Error('Google Maps libraries not fully loaded'));
      }
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });

  return loadPromise;
}

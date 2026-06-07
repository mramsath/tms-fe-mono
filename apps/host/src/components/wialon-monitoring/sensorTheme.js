/** Per-sensor color palettes for Wialon sensor tiles */

const base = (main, bg, border) => ({
  main,
  bg,
  border: `${main}35`,
  iconBg: `${main}20`,
  labelColor: main,
});

export const SENSOR_THEMES = {
  temperature: base('#0288d1', '#e1f5fe'),
  engineOn: base('#2e7d32', '#e8f5e9'),
  engineOff: base('#546e7a', '#eceff1'),
  powerMain: base('#1565c0', '#e3f2fd'),
  powerBackup: base('#ef6c00', '#fff3e0'),
  fuel: base('#7b1fa2', '#f3e5f5'),
  fuelLow: base('#c62828', '#ffebee'),
};

export const getSensorTheme = (type, rawValue) => {
  switch (type) {
    case 'temperature':
      return SENSOR_THEMES.temperature;
    case 'engine':
      return String(rawValue).toLowerCase() === 'on'
        ? SENSOR_THEMES.engineOn
        : SENSOR_THEMES.engineOff;
    case 'power':
      return String(rawValue).toLowerCase() === 'backup'
        ? SENSOR_THEMES.powerBackup
        : SENSOR_THEMES.powerMain;
    case 'fuel': {
      const liters = typeof rawValue === 'number' ? rawValue : parseFloat(rawValue);
      if (!Number.isNaN(liters) && liters < 10) return SENSOR_THEMES.fuelLow;
      return SENSOR_THEMES.fuel;
    }
    default:
      return base('#607d8b', '#eceff1');
  }
};

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// 🔁 Import all namespaces statically
import en_translation from './locales/en/translation.json';
import en_customer from './locales/en/customer.json';
import en_vehicle from './locales/en/vehicle.json';
import en_driver from './locales/en/driver.json'
import en_transportOrder from './locales/en/transportOrder.json'


import si_translation from './locales/si/translation.json';
// import si_customer from './locales/si/customer.json';
import si_vehicle from './locales/si/vehicle.json';
import si_transportOrder from './locales/si/transportOrder.json'


import ta_translation from './locales/ta/translation.json';
// import ta_customer from './locales/ta/customer.json';
import ta_vehicle from './locales/ta/vehicle.json';
import ta_transportOrder from './locales/ta/transportOrder.json'


i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en_translation,
        customer: en_customer,
        vehicle: en_vehicle,
        transportOrder: en_transportOrder
      },
      si: {
        translation: si_translation,
        // customer: si_customer,
        vehicle: si_vehicle,
        transportOrder: si_transportOrder
      },
      ta: {
        translation: ta_translation,
        // customer: ta_customer,
        vehicle: ta_vehicle,
        transportOrder: ta_transportOrder
      },
    },
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'si', 'ta'],
    ns: ['translation', 'customer', 'vehicle', 'transportOrder'], // ✅ Define namespaces
    defaultNS: 'translation',
    debug: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// 🔁 Import all namespaces statically
import { en_customer, en_entity, en_translation, en_transportOrder, en_vehicle, si_customer, si_entity, si_translation, si_transportOrder, si_vehicle, ta_customer, ta_entity, ta_translation, ta_transportOrder, ta_vehicle } from '@tms/shared';



i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en_translation,
        customer: en_customer,
        vehicle: en_vehicle,
        transportOrder: en_transportOrder,
        entity: en_entity
      },
      si: {
        translation: si_translation,
        customer: si_customer,
        vehicle: si_vehicle,
        transportOrder: si_transportOrder,
        entity: si_entity
      },
      ta: {
        translation: ta_translation,
        customer: ta_customer,
        vehicle: ta_vehicle,
        transportOrder: ta_transportOrder,
        entity: ta_entity
      },
    },
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'si', 'ta'],
    ns: ['translation', 'customer', 'vehicle', 'transportOrder'], // ✅ Define namespaces
    defaultNS: 'translation',
    debug: true,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

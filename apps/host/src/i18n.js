import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// 🔁 Import all namespaces statically
import { en_common, en_customer, en_driver, en_entity, en_translation, en_transportOrder, en_vehicle, si_common, si_customer, si_driver, si_entity, si_translation, si_transportOrder, si_vehicle, ta_common, ta_customer, ta_driver, ta_entity, ta_translation, ta_transportOrder, ta_vehicle } from '@tms/shared';



i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en_translation,
        customer: en_customer,
        vehicle: en_vehicle,
        transportOrder: en_transportOrder,
        driver: en_driver,
        entity: en_entity,
        common: en_common
      },
      si: {
        translation: si_translation,
        customer: si_customer,
        vehicle: si_vehicle,
        transportOrder: si_transportOrder,
        driver: si_driver,
        entity: si_entity,
        common: si_common
      },
      ta: {
        translation: ta_translation,
        customer: ta_customer,
        vehicle: ta_vehicle,
        transportOrder: ta_transportOrder,
        driver: ta_driver,
        entity: ta_entity,
        common: ta_common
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

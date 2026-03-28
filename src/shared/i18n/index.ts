import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import uzLatin from './locales/uz-latin.json';
import uzCyrillic from './locales/uz-cyrillic.json';
import ru from './locales/ru.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      'uz-latin': { translation: uzLatin },
      'uz-cyrillic': { translation: uzCyrillic },
      ru: { translation: ru },
    },
    fallbackLng: 'uz-latin',
    lng: localStorage.getItem('erp-ui')
      ? JSON.parse(localStorage.getItem('erp-ui') || '{}').state?.language || 'uz-latin'
      : 'uz-latin',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: 'erp-language',
      caches: ['localStorage'],
    },
  });

export default i18n;

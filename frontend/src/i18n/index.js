import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { messages } from "./messages";

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: Object.fromEntries(
      Object.entries(messages).map(([locale, translation]) => [locale, { translation }]),
    ),
    fallbackLng: "en",
    lng: "en",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
}

export default i18n;

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { messages } from "./messages";
import { dashboardMessages } from "../dashboard/dashboardMessages";
import { administratorProfileMessages } from "../dashboard/administratorProfileMessages";
import { authMessages } from "../auth/authMessages";

const localizedMessages = Object.fromEntries(
  Object.entries(messages).map(([locale, translation]) => [locale, {
    ...translation,
    dashboard: {
      ...dashboardMessages[locale],
      profile: administratorProfileMessages[locale],
    },
    auth: authMessages[locale],
  }]),
);

const resources = Object.fromEntries(
  Object.entries(localizedMessages).map(([locale, translation]) => [locale, { translation }]),
);

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    fallbackLng: "en",
    lng: "en",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
} else {
  Object.entries(localizedMessages).forEach(([locale, translation]) => {
    i18n.addResourceBundle(locale, "translation", translation, true, true);
  });
}

export default i18n;

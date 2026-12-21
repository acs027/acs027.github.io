import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import { Platform } from "react-native";

import en from "@/src/i18n/en.json";
import tr from "@/src/i18n/tr.json";

const locales = Localization.getLocales();
export const deviceLanguage = locales[0]?.languageCode || "en";

// The static web pages are rendered in English, so the web app starts in English
// too and its first render matches that HTML. applyDeviceLanguage() then switches
// to the visitor's language before the page is shown.
const STATIC_LANGUAGE = "en";

i18n
  .use(initReactI18next)
  .init({
     resources: {
      en: { translation: en },
      tr: { translation: tr }
    },
    lng: Platform.OS === "web" ? STATIC_LANGUAGE : deviceLanguage,
    fallbackLng: "en",
   
    interpolation: {
      escapeValue: false
    }
  });

export async function applyDeviceLanguage() {
  if (i18n.language !== deviceLanguage && i18n.hasResourceBundle(deviceLanguage, "translation")) {
    await i18n.changeLanguage(deviceLanguage);
  }
}

export default i18n;

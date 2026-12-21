import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { AntDesign, Entypo, Feather, Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform } from "react-native";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/useColorScheme";
import { applyDeviceLanguage } from "@/src/i18n";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// The icon sets shown on screen. Loading them here puts their @font-face rules
// and preload links into the static HTML, so icons are drawn from the first paint
// instead of popping in (and moving the layout) once the JavaScript has loaded.
const ICON_FONTS = {
  ...AntDesign.font,
  ...Entypo.font,
  ...Feather.font,
  ...Ionicons.font,
};

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// Hides the loading skeleton from app/+html.tsx once the real page is laid out at
// the real window size, in the visitor's language, with its icon fonts loaded.
// It waits for those fonts only: fonts.ready would also wait for fonts nothing
// visible uses, such as the hidden tab bar's.
async function revealWhenReady() {
  await applyDeviceLanguage();
  await Promise.all(
    Object.keys(ICON_FONTS).map((family) => document.fonts?.load(`16px "${family}"`))
  ).catch(() => undefined);
  // Let the re-render from the language change commit and paint first.
  await nextFrame();
  await nextFrame();
  (window as { __revealApp?: () => void }).__revealApp?.();
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts(ICON_FONTS);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    if (Platform.OS === "web") {
      revealWhenReady();
    }
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

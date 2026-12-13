import React, { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Href, Link } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import ReactGA from "react-ga4";

import AboutMe from "@/components/about/AboutMe";
import { ThemedText } from "@/components/utils/ThemedText";
import { useThemeColors } from "@/components/utils/useThemeColors";
import "@/src/i18n";

// Each area of the profile lives under its own URL. To add one, create
// app/<area>/ and list it here with its "landing.areas.<key>" translations.
const AREAS: { key: string; href: Href }[] = [
  { key: "ios", href: "/ios" },
  { key: "art", href: "/art" },
];

export default function LandingScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();

  // The static HTML is rendered without a window width, and hydration does not
  // patch mismatched styles. Remounting AboutMe applies the real layout.
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    if (Platform.OS === "web") {
      ReactGA.initialize("G-HC71E8M7SR");
      ReactGA.send({ hitType: "pageview", page: window.location.pathname });
      document.title = "Ali Cihan Saraç";
    }
  }, []);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <AboutMe key={hydrated ? "client" : "static"} textKey="landing.aboutMe" showBio={false} />

      {AREAS.map(({ key, href }) => (
        <Link key={key} href={href} asChild>
          <Pressable style={StyleSheet.flatten([styles.card, { backgroundColor: colors.card }])}>
            <View style={styles.cardText}>
              <ThemedText type="subtitle">{t(`landing.areas.${key}.title`)}</ThemedText>
              <ThemedText>{t(`landing.areas.${key}.description`)}</ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color="#8E8E93" />
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    maxWidth: 480,
    padding: 20,
    borderRadius: 16,
  },
  cardText: {
    flex: 1,
    gap: 4,
  },
});

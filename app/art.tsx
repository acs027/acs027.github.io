import React, { useEffect, useMemo, useState } from "react";
import {
  Image as RNImage,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { Feather } from "@expo/vector-icons";
import ReactGA from "react-ga4";

type Artwork = { uri: string; width: number; height: number };

// Every image in assets/art is shown, newest (highest file name) first.
// To add a painting, drop a web-sized .jpg or .png into that folder.
const context = require.context("../assets/art", false, /\.(jpe?g|png)$/);
const ARTWORKS: Artwork[] = context
  .keys()
  .sort((a: string, b: string) => b.localeCompare(a, "en", { numeric: true }))
  .map((key: string) => {
    const asset = context(key);
    // Web assets are already { uri, width, height }; native ones are ids.
    return typeof asset === "number" ? RNImage.resolveAssetSource(asset) : asset;
  });

const GAP = 8;

// Puts each painting in the currently shortest column.
function toColumns(count: number): number[][] {
  const columns: number[][] = Array.from({ length: count }, () => []);
  const heights: number[] = new Array(count).fill(0);
  ARTWORKS.forEach((art, index) => {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(index);
    heights[shortest] += art.height / art.width;
  });
  return columns;
}

function Painting({ art }: { art: Artwork }) {
  if (Platform.OS === "web") {
    // A plain <img> gives us native lazy loading, which expo-image lacks here.
    return (
      <img
        src={art.uri}
        alt=""
        loading="lazy"
        decoding="async"
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    );
  }
  return <Image source={art} style={StyleSheet.absoluteFill} contentFit="cover" />;
}

export default function ArtScreen() {
  const { width } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const columnCount = width < 600 ? 2 : width < 1000 ? 3 : width < 1600 ? 4 : 5;
  const columns = useMemo(() => toColumns(columnCount), [columnCount]);

  const step = (by: number) =>
    setSelected((i) => (i === null ? i : (i + by + ARTWORKS.length) % ARTWORKS.length));

  useEffect(() => {
    // The column count depends on the window, which static rendering can't know.
    setMounted(true);
    if (Platform.OS === "web") {
      ReactGA.initialize("G-HC71E8M7SR");
      ReactGA.send({ hitType: "pageview", page: window.location.pathname });
      document.title = "Ali Cihan Saraç | Art";
    }
  }, []);

  const isOpen = selected !== null;
  useEffect(() => {
    if (Platform.OS !== "web" || !isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.grid}>
        {mounted &&
          columns.map((column, c) => (
            <View key={c} style={styles.column}>
              {column.map((index) => {
                const art = ARTWORKS[index];
                return (
                  <Pressable
                    key={art.uri}
                    accessibilityRole="button"
                    accessibilityLabel={`Painting ${index + 1}`}
                    onPress={() => setSelected(index)}
                    style={[styles.tile, { aspectRatio: art.width / art.height }]}
                  >
                    <Painting art={art} />
                  </Pressable>
                );
              })}
            </View>
          ))}
      </ScrollView>

      <Link href="/" asChild>
        <Pressable accessibilityLabel="Back" style={StyleSheet.flatten([styles.iconButton, styles.topLeft])}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </Pressable>
      </Link>

      <Modal visible={isOpen} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={styles.viewer}>
          <Pressable
            accessibilityLabel="Close"
            style={StyleSheet.absoluteFill}
            onPress={() => setSelected(null)}
          />
          {selected !== null && (
            <View pointerEvents="none" style={styles.viewerImage}>
              <Image source={ARTWORKS[selected]} style={{ flex: 1 }} contentFit="contain" />
            </View>
          )}
          <Pressable accessibilityLabel="Previous" style={[styles.iconButton, styles.left]} onPress={() => step(-1)}>
            <Feather name="chevron-left" size={26} color="#FFFFFF" />
          </Pressable>
          <Pressable accessibilityLabel="Next" style={[styles.iconButton, styles.right]} onPress={() => step(1)}>
            <Feather name="chevron-right" size={26} color="#FFFFFF" />
          </Pressable>
          <Pressable accessibilityLabel="Close" style={[styles.iconButton, styles.topRight]} onPress={() => setSelected(null)}>
            <Feather name="x" size={22} color="#FFFFFF" />
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000000" },
  grid: { flexDirection: "row", alignItems: "flex-start", gap: GAP, padding: GAP },
  column: { flex: 1, gap: GAP },
  tile: { width: "100%", overflow: "hidden", borderRadius: 6, backgroundColor: "#1C1C1E" },
  viewer: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.95)" },
  viewerImage: { flex: 1, padding: 16 },
  iconButton: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(28, 28, 30, 0.75)",
  },
  topLeft: { top: 16, left: 16 },
  topRight: { top: 16, right: 16 },
  left: { left: 16, top: "50%", marginTop: -22 },
  right: { right: 16, top: "50%", marginTop: -22 },
});

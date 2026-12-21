import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useHydratedWindowDimensions } from "@/hooks/useHydratedWindowDimensions";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { Feather } from "@expo/vector-icons";
import ReactGA from "react-ga4";

import {
  ART_GAP as GAP,
  ARTWORKS,
  artColumnCount,
  artColumns,
  type Artwork,
} from "@/data/artworks";

function Painting({ art }: { art: Artwork }) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  // An image from the static HTML can finish loading before React attaches onLoad.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  if (Platform.OS === "web") {
    // A plain <img> gives us native lazy loading, which expo-image lacks here.
    // Its tile already has the painting's size, so loading only fades it in.
    return (
      <img
        ref={ref}
        src={art.uri}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          opacity: loaded ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />
    );
  }
  return <Image source={art} style={StyleSheet.absoluteFill} contentFit="cover" />;
}

export default function ArtScreen() {
  const { width } = useHydratedWindowDimensions();
  const [selected, setSelected] = useState<number | null>(null);

  const columnCount = artColumnCount(width);
  const columns = useMemo(() => artColumns(columnCount), [columnCount]);

  const step = (by: number) =>
    setSelected((i) => (i === null ? i : (i + by + ARTWORKS.length) % ARTWORKS.length));

  useEffect(() => {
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
        {columns.map((column, c) => (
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

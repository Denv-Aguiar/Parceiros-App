import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";

type Banner = {
  title: string;
  subtitle: string;
  cta: string;
};

const banners: Banner[] = [
  {
    title: "Sugestões inteligentes",
    subtitle: "Melhore fotos dos 3 produtos mais vendidos",
    cta: "Ver dicas",
  },
  {
    title: "Seja Premium",
    subtitle: "Painel de anúncios para impulsionar seu negócio",
    cta: "Conhecer Premium",
  },
  {
    title: "Destaque no Tuppan-App",
    subtitle: "Coloque sua loja no topo das recomendações",
    cta: "Destacar agora",
  },
];

export default function Banners() {
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    if (width > 0) {
      const index = Math.round(offsetX / width);
      setActive(index);
    }
  };

  // Auto slide a cada 10s
  useEffect(() => {
    if (!width) return;
    const timer = setInterval(() => {
      setActive((prev) => {
        const next = prev + 1 >= banners.length ? 0 : prev + 1;
        scrollRef.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, 10000);
    return () => clearInterval(timer);
  }, [width]);

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={styles.carousel}
      >
        {banners.map((item, index) => (
          <View key={index} style={[styles.slide, { width: width || undefined }]}>
            <ImageBackground
              style={styles.banner}
              imageStyle={styles.bannerImage}
              source={
                index === 0
                  ? require("../../../assets/hero-section/banner-melhore.png")
                  : index === 1
                  ? require("../../../assets/hero-section/banner-2.png")
                  : index === 2
                  ? require("../../../assets/hero-section/banner-3.png")
                  : (undefined as any)
              }
            >
              <View style={styles.overlay}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
                <TouchableOpacity activeOpacity={0.85} style={styles.ctaButton}>
                  <Text style={styles.ctaText}>{item.cta}</Text>
                </TouchableOpacity>
              </View>
            </ImageBackground>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {banners.map((_, i) => (
          <View key={i} style={[styles.dot, active === i && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
    marginBottom: 16,
    width: "100%",
  },
  carousel: {
    width: "100%",
  },
  slide: {
    width: "100%",
  },
  banner: {
    width: "100%",
    minHeight: 180, // altura aumentada
    borderRadius: 0,
    overflow: "hidden",
    backgroundColor: "#ECECEC", // Placeholder para os outros banners
  },
  bannerImage: {
    resizeMode: "cover",
    width: "100%",
    height: "104%", // ocupa toda a altura para evitar corte
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)", // ajuste a opacidade aqui
    padding: 18, // leve aumento para acomodar texto
    justifyContent: "center",
  },
  title: {
    color: "#fff",
    fontSize: 20, // maior para equilibrar com a nova altura
    fontWeight: "800",
    marginBottom: 6,
  },
  subtitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 15, // ligeiramente maior
    marginBottom: 14,
  },
  ctaButton: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  ctaText: {
    color: "#E30613",
    fontWeight: "800",
    fontSize: 14,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  dotActive: {
    backgroundColor: "#E30613",
    width: 16,
  },
});

import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { Feather } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const CARD_WIDTH = width * 0.88;
const SPACING = 20;
const SNAP_INTERVAL = CARD_WIDTH + SPACING;

export default function InsightsCarousel() {
  const scrollX = useRef(new Animated.Value(0)).current;

  const slides = [
    { id: "1", component: <SlideKPIs /> },
    { id: "2", component: <SlideCurve /> },
    { id: "3", component: <SlideStats /> }, // REMOVIDO O SLIDE 3 ORIGINAL
  ];

  return (
    <Animated.FlatList
      data={slides}
      horizontal
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      snapToInterval={SNAP_INTERVAL}
      decelerationRate="fast"
      bounces={false}
      pagingEnabled={false}
      contentContainerStyle={{
        paddingHorizontal: (width - CARD_WIDTH) / 5,
        alignItems: "center",
      }}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: false }
      )}
      renderItem={({ item, index }) => {
        const scale = scrollX.interpolate({
          inputRange: [
            (index - 1) * SNAP_INTERVAL,
            index * SNAP_INTERVAL,
            (index + 1) * SNAP_INTERVAL,
          ],
          outputRange: [0.92, 1, 0.92],
          extrapolate: "clamp",
        });

        return (
          <Animated.View style={[styles.cardWrapper, { transform: [{ scale }] }]}>
            {item.component}
          </Animated.View>
        );
      }}
      ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
    />
  );
}

/* ========================================================= */
/* ================= SLIDE 1 — KPIs ======================== */
/* ========================================================= */

function SlideKPIs() {
  return (
    <View style={styles.cardBlackGlow}>
      <Text style={styles.titleWhite}>Resumo do Dia</Text>

      <View style={styles.rowBetween}>
        <KPI icon="shopping-bag" value="24" label="Pedidos" />
        <KPI icon="dollar-sign" value="R$ 1.280" label="Faturamento" />
        <KPI icon="star" value="4.8" label="Avaliação" />
      </View>

      <MiniBars />
    </View>
  );
}

function KPI({ icon, value, label }) {
  return (
    <View style={styles.kpiBox}>
      <View style={styles.kpiIcon}>
        <Feather name={icon} size={22} color="#FFF" />
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function MiniBars() {
  const values = [4, 8, 12, 10, 16, 22, 18];
  const max = Math.max(...values);

  return (
    <View style={styles.barsRow}>
      {values.map((v, i) => (
        <View
          key={i}
          style={{
            width: 14,
            height: (v / max) * 70,
            backgroundColor: "#E50914",
            borderRadius: 10,
            marginRight: 8,
          }}
        />
      ))}
    </View>
  );
}

/* ========================================================= */
/* ================= SLIDE 2 — CURVE ======================= */
/* ========================================================= */

function SlideCurve() {
  const points = [10, 16, 12, 22, 18, 27, 24];
  const days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const max = Math.max(...points);

  return (
    <View style={styles.cardBlackGlow}>
      <Text style={styles.titleWhite}>Faturamento da Semana</Text>

      <View style={styles.curveArea}>
        {points.map((p, i) => (
          <View key={i} style={styles.curveColumn}>
            <View
              style={{
                height: (p / max) * 120 + 12,
                width: 7,
                backgroundColor: "#E50914",
                borderRadius: 20,
                marginBottom: 6,
              }}
            />
            <Text style={styles.whiteLight}>{days[i]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* ========================================================= */
/* ================= SLIDE 3 — STATS ======================= */
/* ========================================================= */

function SlideStats() {
  return (
    <View style={styles.cardBlackGlow}>
      <Text style={styles.titleWhite}>Atividade Estratégica</Text>

      <View style={styles.statsBox}>
        <Stat icon="users" label="Novos Clientes" value="14" />
        <Stat icon="shopping-cart" label="Pico do Dia" value="38" />
        <Stat icon="trending-up" label="Crescimento" value="+12%" />
        <Stat icon="clock" label="Tempo médio" value="18 min" />
      </View>
    </View>
  );
}

function Stat({ icon, label, value }) {
  return (
    <View style={styles.statLine}>
      <Feather name={icon} size={24} color="#E50914" />
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

/* ========================================================= */
/* ====================== STYLES =========================== */
/* ========================================================= */

const styles = StyleSheet.create({
  cardWrapper: {
    width: CARD_WIDTH,
  },

  cardBlackGlow: {
    width: "100%",
    height: 260,
    backgroundColor: "#000",
    borderRadius: 28,
    padding: 22,
    borderWidth: 1.4,
    borderColor: "rgba(229,9,20,0.35)",
    shadowColor: "#E50914",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 5,
  },

  titleWhite: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 16,
  },

  whiteLight: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  kpiBox: {
    alignItems: "center",
    flex: 1,
  },

  kpiIcon: {
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginBottom: 6,
  },

  kpiValue: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "800",
  },

  kpiLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
  },

  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 20,
    height: 70,
  },

  curveArea: {
    height: 150,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  curveColumn: {
    alignItems: "center",
    width: 35,
  },

  statsBox: {
    marginTop: 16,
    gap: 18,
  },

  statLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  statValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFF",
  },

  statLabel: {
    fontSize: 13,
    color: "#AAA",
  },
});

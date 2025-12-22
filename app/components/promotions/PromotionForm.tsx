import React, { useEffect, useMemo, useState, useContext } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Modal, Image } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Promotion, PromotionType, DiscountType } from "../../context/PromotionsContext";
import { CatalogContext } from "../../context/CatalogContext";
import { API_ORIGIN } from "../../config/api";

type Props = {
  mode: "create" | "edit";
  initial?: Partial<Promotion>;
  onSubmit: (data: Partial<Promotion>) => Promise<void>;
};

const typeOptions: { value: PromotionType; label: string }[] = [
  { value: "product_discount", label: "Produto" },
  { value: "combo", label: "Combo" },
  { value: "flash_sale", label: "Oferta relâmpago" },
  { value: "category_discount", label: "Categoria" },
  { value: "featured", label: "Destaque" },
];

const discountOptions: { value: DiscountType; label: string }[] = [
  { value: "percentage", label: "% Percentual" },
  { value: "fixed", label: "R$ Fixo" },
];

const parseNumberInput = (raw: string) => {
  if (!raw) return 0;
  const normalized = raw.replace(/[^\d.,-]/g, "").replace(",", ".");
  const num = Number(normalized);
  return isNaN(num) ? 0 : num;
};

const formatDateInput = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean);
  return parts.join("/");
};

const toISODate = (value: string) => {
  if (!value) return "";
  const parts = value.split("/");
  if (parts.length !== 3) return value;
  const [d, m, y] = parts.map((p) => Number(p));
  if (!d || !m || !y) return value;
  return `${y.toString().padStart(4, "0")}-${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
};

const formatTimeInput = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  const parts = [digits.slice(0, 2), digits.slice(2, 4)].filter(Boolean);
  return parts.join(":");
};

const formatDateLabel = (iso?: string | null) => {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return "";
  const [y, m, d] = parts.map((p) => Number(p));
  const date = new Date(y, (m || 1) - 1, d || 1);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("pt-BR");
};

const buildISO = (year: number, month: number, day: number) => {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${year}-${pad(month + 1)}-${pad(day)}`;
};

const getDaysInMonth = (year: number, month: number) => {
  const totalDays = new Date(year, month + 1, 0).getDate();
  const days: { iso: string; label: string }[] = [];
  for (let d = 1; d <= totalDays; d++) {
    days.push({ iso: buildISO(year, month, d), label: String(d) });
  }
  return days;
};

const buildWeeks = (year: number, month: number) => {
  const days = getDaysInMonth(year, month);
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 (Dom) .. 6 (Sáb)

  const weeks: Array<Array<{ iso: string; label: string } | null>> = [];
  let currentWeek: Array<{ iso: string; label: string } | null> = [];

  // Placeholders before the 1º dia
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push(null);
  }

  days.forEach((d) => {
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push({ iso: d.iso, label: d.label });
  });

  // Fill last week with placeholders
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
};

export default function PromotionForm({ mode, initial = {}, onSubmit }: Props) {
  const { products, loadProducts } = useContext(CatalogContext);
  const [form, setForm] = useState<Partial<Promotion>>({
    type: (initial.type as PromotionType) || "product_discount",
    name: initial.name || "",
    products: initial.products || null,
    category_id: initial.category_id || null,
    discount_type: initial.discount_type || null,
    discount_value: initial.discount_value || null,
    combo_price: initial.combo_price || null,
    start_at: initial.start_at || "",
    end_at: initial.end_at || "",
    days_of_week: initial.days_of_week || [],
    time_start: initial.time_start || "",
    time_end: initial.time_end || "",
    duration_minutes: initial.duration_minutes || null,
    active: initial.active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<number[]>(() => {
    if (initial.products && Array.isArray(initial.products)) {
      return (initial.products as any[]).map((p) => Number(p.id || p.product_id || p));
    }
    return [];
  });
  const [pickerVisible, setPickerVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState<null | "start" | "end">(null);
  const today = new Date();
  const [calendar, setCalendar] = useState({ month: today.getMonth(), year: today.getFullYear() });
  const [discountInput, setDiscountInput] = useState(() =>
    form.discount_value ? String(form.discount_value) : ""
  );

  useEffect(() => {
    loadProducts?.();
  }, []);

  const isFeatured = form.type === "featured";
  const showDiscount =
    form.type === "product_discount" || form.type === "flash_sale" || form.type === "category_discount";
  const showCombo = form.type === "combo";
  const allowProducts =
    form.type === "product_discount" || form.type === "flash_sale" || form.type === "featured" || form.type === "combo";

  const handleChange = (field: keyof Promotion, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!form.name) return Alert.alert("Validação", "Informe o nome da promoção.");
    if (!form.type) return Alert.alert("Validação", "Selecione o tipo de promoção.");

    if (allowProducts) {
      if (selectedProducts.length === 0) return Alert.alert("Validação", "Selecione pelo menos um produto.");
      const mapped =
        form.type === "combo"
          ? selectedProducts.map((id) => ({ id, qty: 1 }))
          : [{ id: selectedProducts[0], qty: 1 }];
      form.products = mapped as any;
    }

    if (showDiscount && !form.discount_value) {
      return Alert.alert("Validação", "Informe o valor do desconto.");
    }
    if (showCombo && !form.combo_price) {
      return Alert.alert("Validação", "Informe o preço do combo.");
    }

    try {
      setSaving(true);
      await onSubmit(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Tipo de promoção</Text>
      <View style={styles.rowWrap}>
        {typeOptions.map((opt) => {
          const active = form.type === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => handleChange("type", opt.value)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Nome</Text>
      <Text style={styles.helper}>Use nomes curtos e claros para identificar rapidamente a campanha.</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Promoção da tarde"
        value={form.name as string}
        onChangeText={(v) => handleChange("name", v)}
      />

      {allowProducts && (
        <>
          <Text style={styles.sectionTitle}>Selecionar produto(s)</Text>
          <TouchableOpacity style={styles.selector} onPress={() => setPickerVisible(true)} activeOpacity={0.8}>
            <Feather name="shopping-bag" size={16} color="#e60012" />
            <Text style={styles.selectorText}>
              {selectedProducts.length === 0
                ? "Escolher produto"
                : `${selectedProducts.length} produto(s) selecionado(s)`}
            </Text>
            <Feather name="chevron-down" size={16} color="#6b7280" />
          </TouchableOpacity>
          {form.type === "combo" && (
            <Text style={styles.helper}>Selecione 2+ produtos para montar o combo. Quantidade padrão 1 por item.</Text>
          )}

          <Modal visible={pickerVisible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Escolher produtos</Text>
                  <TouchableOpacity onPress={() => setPickerVisible(false)}>
                    <Feather name="x" size={20} color="#111" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={{ maxHeight: 380 }}>
                  {(products || []).map((p) => {
                    const active = selectedProducts.includes(Number(p.id));
                    const single = form.type !== "combo";
                    const apiBase = API_ORIGIN;
                    const imageUri =
                      p.image && String(p.image).startsWith("/uploads") ? `${apiBase}${p.image}` : p.image_url || p.image;

                    return (
                      <TouchableOpacity
                        key={p.id}
                        style={[styles.modalItemCard, active && styles.modalItemCardActive]}
                        activeOpacity={0.85}
                        onPress={() => {
                          setSelectedProducts((prev) => {
                            if (single) return [Number(p.id)];
                            if (active) return prev.filter((id) => id !== Number(p.id));
                            return [...prev, Number(p.id)];
                          });
                        }}
                      >
                        <Image
                          source={
                            imageUri
                              ? { uri: imageUri }
                              : require("../../../assets/dummy/donut-bg.png")
                          }
                          style={styles.modalItemImage}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.modalItemTitle} numberOfLines={1}>
                            {p.name}
                          </Text>
                          <Text style={styles.modalItemPrice}>R$ {Number(p.price || 0).toFixed(2)}</Text>
                        </View>
                        {active && <Feather name="check" size={18} color="#e60012" />}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

        <TouchableOpacity style={styles.modalBtn} onPress={() => setPickerVisible(false)}>
          <Text style={styles.modalBtnText}>Concluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>

      <Modal visible={!!datePickerVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, styles.calendarCard]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{datePickerVisible === "start" ? "Data de início" : "Data de término"}</Text>
              <TouchableOpacity onPress={() => setDatePickerVisible(null)}>
                <Feather name="x" size={20} color="#111" />
              </TouchableOpacity>
            </View>

            <View style={styles.calendarHeader}>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() =>
                  setCalendar((prev) => ({
                    month: prev.month === 0 ? 11 : prev.month - 1,
                    year: prev.month === 0 ? prev.year - 1 : prev.year,
                  }))
                }
              >
                <Feather name="chevron-left" size={18} color="#111" />
              </TouchableOpacity>
              <Text style={styles.calendarTitle}>
                {new Date(calendar.year, calendar.month, 1).toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
              </Text>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() =>
                  setCalendar((prev) => ({
                    month: prev.month === 11 ? 0 : prev.month + 1,
                    year: prev.month === 11 ? prev.year + 1 : prev.year,
                  }))
                }
              >
                <Feather name="chevron-right" size={18} color="#111" />
              </TouchableOpacity>
            </View>

            <View style={styles.weekRow}>
              {["D", "S", "T", "Q", "Q", "S", "S"].map((d, idx) => (
                <Text key={`${d}-${idx}`} style={styles.weekLabel}>
                  {d}
                </Text>
              ))}
            </View>

            <View style={styles.daysGrid}>
              {buildWeeks(calendar.year, calendar.month).map((week, wIdx) => (
                <View key={`w-${wIdx}`} style={styles.weekRowDays}>
                  {week.map((item, idx) => {
                    if (!item)
                      return <View key={`p-${wIdx}-${idx}`} style={[styles.dayCell, styles.dayCellEmpty]} />;
                    const iso = item.iso;
                    const active =
                      (datePickerVisible === "start" && form.start_at === iso) ||
                      (datePickerVisible === "end" && form.end_at === iso);
                    return (
                      <TouchableOpacity
                        key={iso}
                        style={[styles.dayCell, active && styles.dayCellActive]}
                        activeOpacity={0.85}
                        onPress={() => {
                          if (datePickerVisible === "start") handleChange("start_at", iso);
                          if (datePickerVisible === "end") handleChange("end_at", iso);
                          setDatePickerVisible(null);
                        }}
                      >
                        <Text style={[styles.dayLabel, active && styles.dayLabelActive]}>{item.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.modalBtn} onPress={() => setDatePickerVisible(null)}>
              <Text style={styles.modalBtnText}>Concluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
        </>
      )}

      {showDiscount && (
        <>
          <Text style={styles.label}>Tipo de desconto</Text>
          <View style={styles.rowWrap}>
            {discountOptions.map((opt) => {
              const active = form.discount_type === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => handleChange("discount_type", opt.value)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Valor do desconto</Text>
          <TextInput
            style={styles.input}
            placeholder={form.discount_type === "fixed" ? "Ex: 5,90" : "Ex: 10 (%)"}
            keyboardType="numeric"
            value={discountInput}
            onChangeText={(v) => {
              setDiscountInput(v);
              const num = parseNumberInput(v);
              // Para percentual, limita em 100
              const final = form.discount_type === "percentage" ? Math.min(num, 100) : num;
              handleChange("discount_value", Number(final.toFixed(2)));
            }}
          />
        </>
      )}

      {showCombo && (
        <>
          <Text style={styles.label}>Preço do combo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 39.90"
            keyboardType="numeric"
            value={form.combo_price ? String(form.combo_price) : ""}
            onChangeText={(v) => handleChange("combo_price", Number(v))}
          />
          <Text style={styles.helper}>Selecione os produtos na lista (formato JSON simples)</Text>
          <TextInput
            style={[styles.input, { height: 80 }]}
            multiline
            placeholder='[{"id":1,"qty":1},{"id":2,"qty":1}]'
            value={form.products ? JSON.stringify(form.products) : ""}
            onChangeText={(v) => handleChange("products", v)}
          />
        </>
      )}

      {form.type === "category_discount" && (
        <>
          <Text style={styles.label}>ID da categoria</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 5"
            keyboardType="numeric"
            value={form.category_id ? String(form.category_id) : ""}
            onChangeText={(v) => handleChange("category_id", Number(v))}
          />
        </>
      )}

      <Text style={styles.label}>Período</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity
          style={[styles.selector, { flex: 1 }]}
          onPress={() => setDatePickerVisible("start")}
          activeOpacity={0.85}
        >
          <Feather name="calendar" size={16} color="#e60012" />
          <Text style={styles.selectorText}>
            {formatDateLabel(form.start_at as string) || "Início"}
          </Text>
          <Feather name="chevron-down" size={16} color="#6b7280" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.selector, { flex: 1 }]}
          onPress={() => setDatePickerVisible("end")}
          activeOpacity={0.85}
        >
          <Feather name="calendar" size={16} color="#e60012" />
          <Text style={styles.selectorText}>
            {formatDateLabel(form.end_at as string) || "Fim"}
          </Text>
          <Feather name="chevron-down" size={16} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Horário (opcional)</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Início (hh:mm)"
          value={form.time_start ? formatTimeInput(form.time_start as string) : ""}
          onChangeText={(v) => {
            const formatted = formatTimeInput(v);
            setForm((prev) => ({ ...prev, time_start: formatted }));
          }}
        />
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Fim (hh:mm)"
          value={form.time_end ? formatTimeInput(form.time_end as string) : ""}
          onChangeText={(v) => {
            const formatted = formatTimeInput(v);
            setForm((prev) => ({ ...prev, time_end: formatted }));
          }}
        />
      </View>

      {form.type === "flash_sale" && (
        <>
          <Text style={styles.label}>Duração (minutos)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 60"
            keyboardType="numeric"
            value={form.duration_minutes ? String(form.duration_minutes) : ""}
            onChangeText={(v) => handleChange("duration_minutes", Number(v))}
          />
        </>
      )}

      <TouchableOpacity style={[styles.submitBtn, saving && { opacity: 0.6 }]} onPress={handleSubmit} disabled={saving}>
        <Feather name="check-circle" size={18} color="#fff" />
        <Text style={styles.submitText}>{saving ? "Salvando..." : mode === "create" ? "Criar promoção" : "Salvar"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 32, paddingHorizontal: 18, gap: 16 },
  sectionTitle: { fontWeight: "900", fontSize: 18, color: "#0f172a", marginTop: 8 },
  sectionSubtitle: { color: "#6b7280", fontSize: 13, marginTop: 4, marginBottom: 6, fontWeight: "600" },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e6e6e6",
    backgroundColor: "#f9f9f9",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  chipActive: { borderColor: "#E50914", backgroundColor: "#E50914" },
  chipText: { fontWeight: "800", color: "#444" },
  chipTextActive: { color: "#fff" },
  label: { fontWeight: "900", color: "#111", marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: "#f9f9f9",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ededed",
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: "#111",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  helper: { color: "#6b7280", fontSize: 12, marginTop: 6 },
  submitBtn: {
    marginTop: 20,
    backgroundColor: "#E50914",
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    shadowColor: "#e60012",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  submitText: { color: "#fff", fontWeight: "900", fontSize: 16, letterSpacing: 0.2 },
  selector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e6e6e6",
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginTop: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  selectorText: { flex: 1, fontWeight: "800", color: "#111", fontSize: 15 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 16,
  },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  modalTitle: { fontSize: 16, fontWeight: "900", color: "#111" },
  calendarCard: { maxHeight: "80%", width: "92%" },
  modalItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f1f1",
  },
  modalItemText: { fontWeight: "700", color: "#111" },
  modalBtn: {
    marginTop: 14,
    backgroundColor: "#e60012",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  modalBtnText: { color: "#fff", fontWeight: "900" },
  modalItemCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f1f1",
  },
  modalItemCardActive: {
    backgroundColor: "#fff5f5",
  },
  modalItemImage: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
  },
  modalItemTitle: { fontWeight: "800", color: "#111" },
  modalItemPrice: { color: "#6b7280", marginTop: 2, fontWeight: "700" },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  calendarTitle: { fontWeight: "900", fontSize: 17, color: "#111", textTransform: "capitalize" },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f4f4f4",
  },
  weekRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  weekLabel: { width: `${100 / 7}%`, textAlign: "center", color: "#6b7280", fontWeight: "700" },
  weekRowDays: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  daysGrid: {
    flexDirection: "column",
    gap: 6,
    marginBottom: 10,
  },
  dayCell: {
    width: `${100 / 7 - 1}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: "#f7f7f7",
  },
  dayCellEmpty: { backgroundColor: "transparent" },
  dayCellActive: {
    backgroundColor: "#E50914",
  },
  dayLabel: { fontWeight: "700", color: "#111" },
  dayLabelActive: { color: "#fff" },
});

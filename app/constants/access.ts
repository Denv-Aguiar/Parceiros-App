export type HomeKey =
  | "gourmet"
  | "farmacia"
  | "acougue"
  | "barbearia"
  | "roupas"
  | "moveis"
  | "mercado";

const categoryGroups: Record<HomeKey, string[]> = {
  gourmet: ["restaurante", "pizzaria", "hamburgueria", "padaria", "bar", "sorveteria", "lanchonete"],
  farmacia: ["farmacia"],
  acougue: ["acougue"],
  barbearia: ["barbearia"],
  roupas: ["loja de roupas", "roupas", "moda"],
  moveis: ["moveis", "loja de moveis"],
  mercado: ["mercado", "supermercado", "mercearia"],
};

export function normalizeCategory(value?: string | null) {
  if (!value) return "";
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function resolveHomeByCategory(category?: string | null): { home: HomeKey; normalized: string } | null {
  const normalized = normalizeCategory(category);
  const entry = Object.entries(categoryGroups).find(([, list]) => list.includes(normalized));
  if (!entry) return null;
  const [home] = entry;
  return { home: home as HomeKey, normalized };
}

export function hasGourmetAccess(category?: string | null) {
  return resolveHomeByCategory(category)?.home === "gourmet";
}

export function getAllowedCategories(home: HomeKey = "gourmet") {
  return categoryGroups[home];
}

// Evita warning do expo-router por estar em /app/constants
export default function AccessConstRoute() {
  return null;
}

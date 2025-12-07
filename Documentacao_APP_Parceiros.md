# Documentacao do App Parceiros (Expo / React Native Web)

## 1) Visao geral e fluxo de dados
- App de gestao de loja (catalogo, complementos, status e pedidos) com backend Node/Express.
- Usa `EXPO_PUBLIC_API_URL` (ex.: `http://192.168.x.x:3333/api`).
- Autenticacao JWT via `AuthContext`; imagens vem do backend em `/uploads/...` (app remove `/api` ao montar URL).

## 1.1) Telas
- Home `/(home)/index.tsx`: header premium, banners, KPIs.
- Catalogo: `/(home)/catalog/index.tsx`, `/(home)/catalog/create-product.tsx`.
- Pedidos: `/(home)/orders/index.tsx` com componentes em `components/orders/` (filtros, lista, card, sheet).
- Shell: `components/Header.tsx`, `components/Sidebar.tsx`, `components/home/Banners.tsx`, `components/KPISection.tsx`.
- Pendentes: Financeiro `/(home)/finance`, Promocoes `/(home)/promotions`, Entregadores `/(home)/delivery`, Configuracoes `/(home)/settings`, Suporte `/(home)/support`.

## 2) Mapa Front -> Backend
- `context/AuthContext.tsx`: `POST /auth/login`, `GET /me`; `GET /store/me`, `PATCH /store/status`.
- `context/CatalogContext.tsx`: categorias (`/categories/...`), produtos (`/products/...`), complementos (`/addons/...`).
- Pedidos: lista `/orders?status=...&period=...`, detalhe `/orders/:id` (itens + events), update `/orders/:id/status`.

## 3) Paginas (expo-router)
- `app/(home)/catalog/index.tsx`: visao geral/produtos/complementos.
- `app/(home)/catalog/create-product.tsx`: criacao de produto (multipart).
- `app/(home)/orders/index.tsx`: filtros de status/periodo, cards com SLA/ETA e sheet de detalhe.

## 4) Componentes
- Catalogo: `components/catalog/categories/CategorySection.tsx`, `products/ProductItemSmall.tsx`, `products/EditProductModal.tsx`, `addons/AddonGroup.tsx`, `addons/AddonItem.tsx`, `addons/CreateAddonGroupModal.tsx`, `addons/CreateAddonItemModal.tsx`.
- Pedidos: `components/orders/FiltersBar.tsx`, `OrdersList.tsx`, `OrderCard.tsx`, `OrderDetailSheet.tsx`, helper `StatusMeta.ts`.
- Shell/UI: `components/Header.tsx`, `components/Sidebar.tsx`, `components/home/Banners.tsx`, `components/KPISection.tsx`.

## 5) Contextos
- `AuthContext`: login/logout, `/me`, token em AsyncStorage; helpers `refreshStore` (/store/me), `updateStoreStatus` (/store/status).
- `CatalogContext`: `loadCategories`, `loadProducts`, `loadAddonGroups`; CRUD de categorias, produtos (multipart), complementos (grupos/itens).
- Pedidos (a conectar): listar `/orders`, detalhar `/orders/:id`, atualizar status `/orders/:id/status`; mapear resposta para shape de `StatusMeta` (status, bucket, slaMinutes, eta, items, timeline).

## 6) Fluxo de complementos
1) Grupos/itens criados no backend (`POST /addons/groups` ou `/addons/items`) retornam IDs reais.  
2) Update/desativacao: `PUT /addons/groups/:id`, `PUT /addons/items/:id`.  
3) Exclusao: `DELETE /addons/groups/:id` (remove itens) ou `DELETE /addons/items/:id`.  
4) Salvar produto envia apenas IDs reais (descarta `temp-`); backend usa `product.setAddonGroups(validGroups)`.  
5) Apos operacoes: `loadProducts/loadCategories/loadAddonGroups`.

## 7) Campos em produto (create/update)
- Obrigatorios: `store_id`, `category_id`, `name`, `price`.
- Opcionais: `description`, `type`, `featured`, `stockControl`, `stockQty`, `serve`, `weight`, `weightUnit`, `tags`, `drinks`, `addonGroups` (array), `image` (arquivo).

## 8) Boas praticas
- Definir `EXPO_PUBLIC_API_URL` com `/api`; garantir login antes de acessar catalogo.
- Complementos: use apenas IDs reais; imagens via multipart no PUT/POST quando houver troca de foto.

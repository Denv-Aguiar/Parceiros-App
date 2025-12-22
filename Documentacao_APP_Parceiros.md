# Documentacao do App Parceiros (Expo / React Native Web)

## 1) Visao geral
- App de gestao de loja (catalogo, complementos, status, pedidos, financeiro, promocoes, entregadores, configuracoes) com backend Node/Express.
- **Configuracao centralizada de API**: IP e porta configurados em `app/config/api.ts` (padrao: `192.168.3.9:3334`). Pode ser sobrescrito via `EXPO_PUBLIC_API_URL` no `.env`.
- Autenticacao JWT via `AuthContext`; imagens ficam em `/uploads/...` (URL publica montada com `APP_URL` do backend).

## 1.1) Telas principais
- Home gourmet `/(home)/index.tsx`: header, banners, KPIs; gate de categoria usa `constants/access`.
- Catalogo: `/(home)/catalog/index.tsx`, `/(home)/catalog/create-product.tsx` (wizard 4 passos, multipart web/mobile).
- Entregadores: `/(home)/delivery/index.tsx` (abas Loja/App, metricas, filtros, cards de loja e prestadores do App; modais de cadastro/edicao, detalhes, historico e solicitacao premium).
- Pedidos: `/(home)/orders/index.tsx` com abas (todos/aberto/concluido/cancelado), busca por codigo, lista com atualizacao em tempo real (polling a cada 2 segundos). Tela de detalhes `/(home)/orders/[id].tsx` com todos os dados do pedido e botao funcional para atualizar status.
- Financeiro: `/(home)/finance/index.tsx` resumo (hoje/7d/30d/pendentes) e transacoes (bruto/taxa/liquido).
- Promocoes: `/(home)/promotions/index.tsx`, `/(home)/promotions/create.tsx`, `/(home)/promotions/edit.tsx`.
- Configuracoes (gourmet):
  - `/(home)/settings/index.tsx`: lista de cards.
  - `/(home)/settings/profile.tsx`: perfil da loja (foto, capa, nome, descricao, categoria somente leitura) integrado ao backend.
  - `/(home)/settings/address.tsx`: endereco da loja integrado ao backend.
  - `/(home)/settings/hours.tsx`, `delivery.tsx`, `payments.tsx`, `notifications.tsx`, `orders.tsx`, `visibility.tsx`, `app.tsx`, `security.tsx`, `support.tsx`: UIs locais (mock) aguardando backend.
- Futuras homes (placeholders): `/(home-farmacia)`, `/(home-acougue)`, `/(home-barbearia)`, `/(home-roupas)`, `/(home-moveis)`, `/(home-mercado)`.

## 2) Mapa Front -> Backend
- `context/AuthContext.tsx`: `POST /auth/login`, `GET /me`; `GET /store/me`, `PATCH /store/status`.
- Configuracoes:
  - Perfil: `/(home)/settings/profile.tsx` -> `GET /store/me` (preenche foto/capa/nome/descricao/categoria), `PUT /store/profile` (FormData com `nome_fantasia`, `description`, `profile_image`, `cover_image`).
  - Endereco: `/(home)/settings/address.tsx` -> `GET /store/me` (rua/numero/bairro/cidade/estado/cep) e `PUT /store/profile` com esses campos (mesmo endpoint do perfil; reference/location ainda apenas local).
- Catalogo (`CatalogContext`): categorias (`/categories/...`), produtos (`/products/...`) com upload (FormData) e exclusao, complementos (`/addons/...`).
- Entregadores (tela): `GET/POST/PUT/DELETE /delivery`, `PUT /delivery/:id/status`, `GET /delivery/:id/history` (placeholder). Upload de foto via FormData com `photo`.
- Pedidos: lista `/orders?status=...&period=...`, detalhe `/orders/:id` (inclui `client` com `profile_image_url` e `address` estruturado), update `/orders/:id/status` (PATCH, com fallback para PUT).
- Financeiro: `/(home)/finance` consome `GET /finance/summary` e `GET /finance/transactions`.
- Promocoes: `PromotionsContext` consome `/promotions/store/:store_id`, `POST /promotions`, `PUT /promotions/:id`, `PATCH /promotions/:id/status`, `DELETE /promotions/:id`.

## 3) Paginas (expo-router)
- `app/(home)/catalog/index.tsx`: visao geral de categorias/produtos.
- `app/(home)/catalog/create-product.tsx`: criacao de produto (multipart) usando `CatalogContext.createProduct`.
- `app/(home)/delivery/index.tsx`: gerenciamento de entregadores (abas Loja/App, metricas, cards, modal de cadastro/edicao, detalhes, historico e solicitacao premium).
- `app/(home)/orders/index.tsx`: abas + busca + lista com atualizacao em tempo real (polling a cada 2 segundos).
- `app/(home)/orders/[id].tsx`: tela completa de detalhes do pedido com informacoes do cliente, timeline, itens, total e botao funcional para atualizar status.
- `app/(home)/finance/index.tsx`: cards de resumo e lista de transacoes.
- `app/(home)/promotions/index.tsx`: lista de promocoes com acoes.
- `app/(home)/promotions/create.tsx`: wizard simples para criar promo.
- `app/(home)/promotions/edit.tsx`: edicao completa da promocao.
- `app/(home)/settings/*`: cards principais e subtelas (perfil, endereco, horarios, entregas, pagamentos, pedidos, visibilidade, notificacoes, app, seguranca, suporte).

## 4) Componentes principais
- Catalogo: `components/catalog/categories/CategorySection.tsx`, `products/ProductItemSmall.tsx`, `products/EditProductModal.tsx`, `addons/AddonGroup.tsx`, `addons/AddonItem.tsx`, `addons/CreateAddonGroupModal.tsx`, `addons/CreateAddonItemModal.tsx`.
- Pedidos: `components/orders/OrdersList.tsx`, `OrderCard.tsx`, `OrderDetailSheet.tsx`, helper `StatusMeta.ts`.
- Promocoes: `components/promotions/PromotionCard.tsx`, `PromotionForm.tsx`.
- Shell/UI: `components/Header.tsx`, `components/Sidebar.tsx`, `components/home/Banners.tsx`, `components/KPISection.tsx`.
- Entregadores: `components/delivery/DeliveryCard.tsx`, `DeliveryMetrics.tsx`, `DeliveryFormModal.tsx`, `DeliveryDetails.tsx`, `DeliveryRequestModal.tsx`.
- Configuracoes: `components/settings/HeaderSettings.tsx`, `SettingsCard.tsx`, `SettingsSection.tsx`.

## 5) Contextos
- `AuthContext`: login/logout, `/me`, token em AsyncStorage; helpers `refreshStore` (/store/me), `updateStoreStatus` (/store/status).
- `CatalogContext`: `loadCategories`, `loadProducts`, `loadAddonGroups`; CRUD de categorias, produtos (multipart), complementos; `deleteProduct`; suporta image-picker (mobile) e input file (web).
- `PromotionsContext`: `loadPromotions`, `createPromotion`, `updatePromotion`, `togglePromotionStatus`, `deletePromotion`.
- Entregadores (na tela): estado local `deliveries`, `appFilter`, `tab`, `isModalOpen`, `detailVisible`, `historyVisible`, fluxo de solicitacao (`requestVisible`, `requestStatus`, `requestCountdown`); chamadas diretas ao backend conforme endpoints; upload de foto via FormData (web envia `File`, mobile `{ uri, name, type }`).
- Regras de lista: aba Loja mostra origin != "app"/"provider"; aba App mostra origin "app" ou "provider". A resposta aceita array direto ou `{ data: [...] }`. Logs no console ajudam a depurar quando a lista vem vazia.
- Configuracoes (perfil/endereco): estado local nas telas; chamadas diretas ao backend conforme rotas acima; upload de foto/capa converte `blob:` em `File` no web antes de enviar.

## 6) Modal Premium de Solicitacao (Entregadores App)
- Componente: `components/delivery/DeliveryRequestModal.tsx`.
- Estados: `pending` | `available` | `confirmed`.
- Visual: overlay escuro, card 24px, topo vermelho com avatar grande, sombra forte; layout inspirado em Uber/99 (sem mapa).
- Blocos: status/titulo, nome do entregador, helper, card de loja (somente endereco da loja) e taxa do entregador.
- Botao gigante arredondado (vermelho/cinza) com contador animado no estado `available`.
- Animacoes: entrada (scale 0.92->1 + fade), pulso em loading/check e contador animado.

## 7) Configuracoes - detalhes de integracao
- Perfil (`/settings/profile.tsx`):
  - GET `/store/me` preenche `profile_image_url`, `cover_image_url`, `nome_fantasia`, `description`, `categoria`.
  - PUT `/store/profile` envia FormData (`nome_fantasia`, `description`, `profile_image`, `cover_image`).
  - Categoria e somente leitura.
  - Upload: no web, `blob:` e convertido em `File`; no mobile, `{ uri, name, type }`.
- Endereco (`/settings/address.tsx`):
  - GET `/store/me` preenche `rua, numero, bairro, cidade, estado, cep`.
  - PUT `/store/profile` envia esses campos. Reference/location ainda apenas local (nao salva).
- Outras subtelas (horarios, entregas, pagamentos, notificacoes, pedidos, visibilidade, app, seguranca, suporte): UIs locais aguardando endpoints.

## 8) Configuracao de API (IP e Porta)
- **Arquivo centralizado**: `app/config/api.ts` contem `DEFAULT_API_HOST` (padrao: `192.168.3.9`) e `API_PORT` (padrao: `3334`).
- **Prioridade de configuracao**:
  1. Variavel de ambiente `EXPO_PUBLIC_API_URL` (maior prioridade)
  2. Web: usa `window.location.hostname` com porta configurada
  3. Mobile: usa `DEFAULT_API_HOST` configurado
- **Como alterar IP**: Edite `DEFAULT_API_HOST` em `app/config/api.ts` ou defina `EXPO_PUBLIC_API_URL` no arquivo `.env`.
- **Exportacoes**: `API_URL` (base completa), `API_ORIGIN` (sem `/api`), `normalizeUrl` (helper para URLs relativas).
- Todos os arquivos do app importam de `../config/api` ou `../../config/api` conforme a profundidade.

## 9) Sistema de Atualizacao em Tempo Real (Pedidos)
- **Polling automatico**: A tela de pedidos (`/(home)/orders/index.tsx`) atualiza automaticamente a cada 2 segundos.
- **Atualizacao silenciosa**: Durante o polling, nao mostra loading para nao interromper a navegação.
- **Indicador visual**: Ponto verde animado aparece ao lado de "Pedidos" quando esta atualizando.
- **Gerenciamento de ciclo de vida**: 
  - Pausa quando o app esta em background
  - Retoma quando o app volta ao foreground
  - Limpa o intervalo quando a tela e desmontada
- **Recarregamento ao voltar**: Quando o app volta ao foreground, recarrega imediatamente.

## 10) Tela de Detalhes do Pedido - Design Moderno
- **Arquivo**: `/(home)/orders/[id].tsx` - Tela completa substituindo o modal anterior (`OrderDetailSheet.tsx`).
- **Design**: Interface moderna baseada em `novatela222.html` com cards estilizados, cores vibrantes e layout limpo.
- **Funcionalidades principais**:
  - **Barra superior**: Botões de voltar, imprimir e chat (ícone vermelho)
  - **Cards informativos**:
    - Tipo de pedido (Delivery/Retirada) com ícone
    - SLA com contador regressivo em minutos
    - Informações do cliente com foto de perfil (ou avatar com inicial como fallback)
    - Card de endereço completo (apenas para entregas) com referência
    - Lista de itens do pedido
    - Card financeiro com subtotal, taxas de entrega/serviço, cupom (se houver), total e forma de pagamento no footer
  - **Atualização de status**: 
    - Botão dinâmico que muda conforme o status atual (ex: "Iniciar Preparo", "Sair para Entrega", "Marcar como Entregue")
    - Confirmação antes de atualizar (Alert no mobile, window.confirm no web)
    - Atualização imediata do estado local + recarregamento do servidor
    - Suporte para web e mobile (usa `Platform.OS` para detectar ambiente)
  - **Botões de ação**:
    - Botão "Recusar" (sempre visível quando pedido não está entregue/cancelado)
    - Botão de atualizar status (dinâmico conforme próximo status)
    - Botões desaparecem automaticamente quando pedido está "entregue" ou "cancelado"
- **Integração com backend**:
  - Endpoint: `GET /orders/:id` retorna dados completos incluindo `client` com `profile_image_url` e `address` estruturado
  - Endpoint: `PATCH /orders/:id/status` para atualizar status (tenta PUT primeiro, fallback para PATCH)
  - Backend inclui `ClientAddress` no include do Sequelize para buscar endereço padrão do cliente
- **Normalização de URLs**: Sistema inteligente que normaliza URLs de imagens para usar `API_ORIGIN` correto, evitando problemas de conexão quando host é diferente
- **Navegação**: Ao clicar em um pedido na lista, abre via `router.push(\`/(home)/orders/\${order.id}\`)`.

## 11) Boas praticas
- Definir `EXPO_PUBLIC_API_URL` com `/api` OU editar `app/config/api.ts`; garantir login antes de acessar configuracoes e catalogo.
- Para uploads, sempre enviar `multipart/form-data`; deixar o axios definir o boundary (nao setar manual).
- Em web, converter `blob:` de image-picker para `File` antes de anexar no FormData.
- Categorias: usar `constants/access.ts` (`resolveHomeByCategory`, `getAllowedCategories`) para gate de home; home gourmet aceita `restaurante`, `pizzaria`, `hamburgueria`, `padaria`, `bar`, `sorveteria`, `lanchonete`.

## 12) Novidades (últimas atualizações)

### 12.1) Tela de Detalhes do Pedido - Redesign Completo
- **Design moderno**: Interface completamente redesenhada baseada em `novatela222.html` com cards estilizados, gradientes e layout profissional
- **Foto do cliente**: Exibe foto real do perfil do cliente ou avatar com inicial como fallback (usando `LinearGradient`)
- **Card de endereço completo**: Mostra endereço estruturado com rua, número, complemento, bairro, cidade, estado, CEP e referência (apenas para pedidos de entrega)
- **Card financeiro aprimorado**: 
  - Subtotal, Taxa de entrega, Taxa de serviço
  - Cupom (se aplicável) com destaque visual
  - Total destacado
  - Forma de pagamento no footer do card
- **Botões de ação**:
  - Botão de chat (vermelho) no topo direito
  - Botões de atualizar status (vermelhos) na parte inferior
  - Botões desaparecem automaticamente quando pedido está entregue ou cancelado
- **Suporte multiplataforma**: Funciona corretamente em web (usa `window.confirm`) e mobile (usa `Alert.alert`)

### 12.2) Melhorias Técnicas
- **Normalização de URLs**: Sistema inteligente que detecta quando URL de imagem tem host diferente do `API_ORIGIN` e reconstrói usando o host correto
- **Atualização de status melhorada**: 
  - Atualização imediata do estado local para feedback visual rápido
  - Recarregamento do servidor para garantir sincronização
  - Logs detalhados para debug
  - Tratamento de erros robusto
- **Backend aprimorado**: 
  - `OrderController.detail` agora inclui `ClientAddress` no Sequelize include
  - Retorna `profile_image_url` formatado para o cliente
  - Retorna endereço estruturado no objeto `client.address`
  - Fallback manual para buscar cliente/endereço se include falhar

### 12.3) Outras Funcionalidades
- **Configuração centralizada de API** (`app/config/api.ts`): IP e porta configurados em um único arquivo. Facilita mudanças de rede sem editar múltiplos arquivos. Padrão: `192.168.3.9:3334`.
- **Sistema de atualização em tempo real de pedidos**: Polling automático a cada 2 segundos na tela de pedidos (`/(home)/orders/index.tsx`). Pedidos aparecem automaticamente sem necessidade de atualizar manualmente. Indicador visual mostra quando está atualizando.
- **Configurações de Entrega (tela `/settings/delivery.tsx`)**: agora consome a API real `GET/PUT /api/store/settings` usando token do parceiro. Campos suportados: `delivery_fee`, `min_delivery_value`, `delivery_radius_enabled`/`delivery_radius_km`, `delivery_time_label`, `pickup_enabled`. Decimais enviados em ponto (e tratados no backend).
- **Service layer**: novo serviço `app/api/storeSettings.ts` centraliza as chamadas para a rota acima.
- **Comportamento**: ao salvar, o raio é zerado quando `delivery_radius_enabled=false`; tempo de entrega é salvo como label (`20-30 min`, `30-45 min`, etc.).

## 13) Correções de Bugs e Melhorias Recentes
- **Correção de hooks**: Movidos todos os hooks (`useState`, `useEffect`, `useMemo`, etc.) para o topo do componente antes de qualquer early return, resolvendo erro "Rendered more hooks than the previous render"
- **Correção de imagens**: Sistema de normalização de URLs corrige problemas de `ERR_CONNECTION_TIMED_OUT` quando host da imagem é diferente do `API_ORIGIN`
- **Correção de sintaxe**: Removida anotação TypeScript (`: any`) do código JavaScript no backend que causava crash do servidor
- **Melhorias de UX**: 
  - Botões de ação desaparecem quando pedido está finalizado
  - Feedback visual imediato ao atualizar status
  - Logs detalhados para facilitar debug
  - Tratamento de erros mais robusto

# Configuração da API

## 📍 Como alterar o IP da API

Para mudar o IP da API quando você mudar de rede, edite **apenas um arquivo**:

### `Parceiros-App/app/config/api.ts`

Altere a constante `DEFAULT_API_HOST` na linha 11:

```typescript
const DEFAULT_API_HOST = "192.168.3.9"; // ← ALTERE AQUI
```

## ✅ Vantagens desta solução

1. **Configuração centralizada**: Todos os arquivos usam a mesma configuração
2. **Fácil manutenção**: Mude em um único lugar
3. **Prioridade de configuração**:
   - 1º: Variável de ambiente `EXPO_PUBLIC_API_URL` (maior prioridade)
   - 2º: Web: usa o hostname atual
   - 3º: Mobile: usa o `DEFAULT_API_HOST` configurado

## 🔧 Como usar em novos arquivos

```typescript
import { API_URL, API_ORIGIN, normalizeUrl } from "../config/api";

// API_URL = "http://192.168.3.9:3333/api"
// API_ORIGIN = "http://192.168.3.9:3333"
// normalizeUrl() = função para normalizar URLs relativas
```

## 📝 Arquivos atualizados

Todos os seguintes arquivos foram atualizados para usar a configuração centralizada:

**Contextos:**
- `app/context/AuthContext.tsx`
- `app/context/CatalogContext.tsx`
- `app/context/PromotionsContext.tsx`

**Serviços:**
- `app/api/storeSettings.ts`

**Telas:**
- `app/(home)/orders/index.tsx`
- `app/(home)/finance/index.tsx`
- `app/(home)/delivery/index.tsx`
- `app/(home)/settings/address.tsx`
- `app/(home)/settings/profile.tsx`
- `app/(auth)/register/step5-comercio-info.tsx`

**Componentes:**
- `app/components/catalog/addons/AddonItem.tsx`
- `app/components/catalog/products/EditProductModal.tsx`
- `app/components/catalog/products/ProductItemSmall.tsx`
- `app/components/catalog/products/ProductItemLarge.tsx`
- `app/components/catalog/categories/EditCategoryModal.tsx`
- `app/components/catalog/categories/CreateCategoryModal.tsx`
- `app/components/promotions/PromotionForm.tsx`
- `app/components/delivery/DeliveryRequestModal.tsx`
- `app/components/delivery/DeliveryCard.tsx`

## 🚀 Alternativa: Variável de Ambiente

Você também pode definir a variável de ambiente `EXPO_PUBLIC_API_URL` no arquivo `.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.3.9:3333/api
```

Isso terá prioridade sobre o `DEFAULT_API_HOST` configurado no código.

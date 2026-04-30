# CRM · Atendimentos via WhatsApp por agentes de IA

App fullstack em **Node/Express + React (Vite)** que exibe métricas dos atendimentos do mês corrente. Em produção o Express serve a API **e** o build estático do React na mesma porta — pronto pra deploy em hosts Node single-app (ex.: Cloudfy).

## Métricas exibidas

- Total de atendimentos no mês
- Atendimentos por dia da semana (gráfico de barras)
- Horário comercial × fora do horário no mês (gráfico de pizza)
- Conversas por agente (gráfico de barras horizontal)

> Os dados são gerados de forma determinística no backend (mock) com base no mês atual — sem necessidade de banco.

## Estrutura

```
crmTeste/
├── package.json     # raiz: deps do backend + scripts build/start
├── backend/
│   └── server.js    # Express: API + serve frontend/dist em produção
└── frontend/        # React + Vite, build vai para frontend/dist
```

## Rodar localmente

### Modo produção (um único processo)

```bash
npm install
npm run build
npm start
```

App em `http://localhost:3001`.

### Modo desenvolvimento (com hot-reload)

Dois terminais:

```bash
# terminal 1 — backend
npm install
npm run dev:backend

# terminal 2 — frontend (proxy /api → backend)
npm run dev:frontend
```

App em `http://localhost:5173`.

## Deploy no Cloudfy

Configurações:

| Campo | Valor |
|---|---|
| **Versão do Node** | Node 18 |
| **Diretório Raiz** | `/` |
| **Comando de Instalação** | `npm install` (auto) |
| **Comando de Build** | `npm run build` (auto) |
| **Diretório de Saída** | *(deixar em branco — não é estático)* |

O Cloudfy vai rodar `npm install` → `npm run build` → `npm start`. O Express escuta na porta de `process.env.PORT`.

## Endpoint

`GET /api/metrics`:

```json
{
  "referenceMonth": "2026-04",
  "total": 759,
  "byDayOfWeek": [{ "day": "Domingo", "total": 74 }, ...],
  "businessHours": [
    { "name": "Horário comercial", "value": 457 },
    { "name": "Fora do horário", "value": 302 }
  ],
  "byAgent": [{ "agent": "Atlas", "total": 167 }, ...]
}
```

Horário comercial = seg–sex, 09h–18h.

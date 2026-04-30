# CRM · Atendimentos via WhatsApp por agentes de IA

Dashboard React (Vite + Recharts) com métricas de atendimentos feitos por agentes de IA via WhatsApp. Os dados são gerados de forma determinística no próprio frontend (mock baseado no mês corrente) — app totalmente estático, sem backend.

## Métricas exibidas

- Total de atendimentos no mês
- Atendimentos por dia da semana (gráfico de barras)
- Horário comercial × fora do horário no mês (gráfico de pizza)
- Conversas por agente (gráfico de barras horizontal)

## Estrutura

```
crmTeste/
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── lib/metrics.js        # geração de métricas mock
        └── components/           # MetricCard + 3 gráficos
```

## Rodar localmente

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

## Build de produção

```bash
cd frontend
npm install
npm run build    # gera frontend/dist
npm run preview  # preview local de dist
```

## Deploy no Cloudfy (GitHub source)

Em **Build e deploy**:

| Campo | Valor |
|---|---|
| Versão do Node | Node 18 |
| Diretório Raiz | `frontend` |
| Comando de Instalação | *em branco (auto = `npm install`)* |
| Comando de Build | *em branco (auto = `npm run build`)* |
| Diretório de Saída | `dist` |

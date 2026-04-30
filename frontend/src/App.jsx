import { useEffect, useState } from 'react';
import MetricCard from './components/MetricCard.jsx';
import DayOfWeekChart from './components/DayOfWeekChart.jsx';
import BusinessHoursChart from './components/BusinessHoursChart.jsx';
import AgentChart from './components/AgentChart.jsx';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function formatReferenceMonth(ref) {
  if (!ref) return '';
  const [year, month] = ref.split('-');
  return `${MONTH_NAMES[Number(month) - 1]} de ${year}`;
}

export default function App() {
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/metrics')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => {
        setMetrics(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="page">
        <div className="status">Carregando métricas...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="status status--error">
          Falha ao carregar métricas: {error}
          <br />
          Verifique se o backend está rodando em http://localhost:3001
        </div>
      </div>
    );
  }

  const topAgent = metrics.byAgent[0];
  const businessTotal = metrics.businessHours.find(b => b.name === 'Horário comercial')?.value ?? 0;
  const businessPct = metrics.total ? Math.round((businessTotal / metrics.total) * 100) : 0;

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>CRM · Atendimentos via WhatsApp</h1>
          <p className="subtitle">
            Métricas dos atendimentos realizados por agentes de IA · {formatReferenceMonth(metrics.referenceMonth)}
          </p>
        </div>
      </header>

      <section className="cards">
        <MetricCard label="Total de atendimentos no mês" value={metrics.total.toLocaleString('pt-BR')} accent="indigo" />
        <MetricCard label="Em horário comercial" value={`${businessPct}%`} hint={`${businessTotal.toLocaleString('pt-BR')} conversas`} accent="emerald" />
        <MetricCard label="Agente com mais conversas" value={topAgent?.agent ?? '—'} hint={topAgent ? `${topAgent.total.toLocaleString('pt-BR')} atendimentos` : ''} accent="amber" />
        <MetricCard label="Agentes ativos" value={metrics.byAgent.length} accent="rose" />
      </section>

      <section className="charts">
        <div className="chart-card chart-card--wide">
          <h2>Atendimentos por dia da semana</h2>
          <DayOfWeekChart data={metrics.byDayOfWeek} />
        </div>

        <div className="chart-card">
          <h2>Horário comercial × fora do horário</h2>
          <BusinessHoursChart data={metrics.businessHours} />
        </div>

        <div className="chart-card chart-card--wide">
          <h2>Conversas por agente</h2>
          <AgentChart data={metrics.byAgent} />
        </div>
      </section>
    </div>
  );
}

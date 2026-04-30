import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function AgentChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical" margin={{ top: 16, right: 24, bottom: 8, left: 24 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
        <XAxis type="number" stroke="#94a3b8" tickLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="agent" stroke="#94a3b8" tickLine={false} width={80} />
        <Tooltip
          cursor={{ fill: 'rgba(244, 114, 182, 0.08)' }}
          contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }}
          labelStyle={{ color: '#e2e8f0' }}
          formatter={(value) => [value, 'Conversas']}
        />
        <Bar dataKey="total" fill="#f472b6" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

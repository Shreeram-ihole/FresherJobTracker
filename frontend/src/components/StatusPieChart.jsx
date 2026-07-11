import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#2563eb', '#0891b2', '#7c3aed', '#16a34a', '#dc2626', '#64748b'];

export default function StatusPieChart({ data = {} }) {
  const rows = Object.entries(data).map(([name, value]) => ({ name, value })).filter((row) => row.value > 0);

  if (!rows.length) return <div className="empty-state">No status data yet.</div>;

  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
            {rows.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

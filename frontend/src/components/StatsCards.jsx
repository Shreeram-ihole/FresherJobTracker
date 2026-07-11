const statusValue = (summary, key) => summary?.by_status?.[key] || 0;

export default function StatsCards({ summary }) {
  const cards = [
    { label: 'Total', value: summary?.total_applications || 0 },
    { label: 'Interviews', value: statusValue(summary, 'Interview') },
    { label: 'Offers', value: statusValue(summary, 'Offer') },
    { label: 'Rejected', value: statusValue(summary, 'Rejected') }
  ];

  return (
    <section className="stats-grid">
      {cards.map((card) => (
        <article className="stat-card" key={card.label}>
          <span>{card.label}</span>
          <strong>{card.value}</strong>
        </article>
      ))}
    </section>
  );
}

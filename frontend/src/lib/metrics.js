const AGENTS = ['Aurora', 'Nimbus', 'Atlas', 'Luna', 'Orion'];
const DAYS_OF_WEEK = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generateConversations() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rand = seededRandom(year * 100 + month);

  const conversations = [];
  let id = 1;

  for (let day = 1; day <= daysInMonth; day++) {
    const dow = new Date(year, month, day).getDay();
    const baseVolume = dow === 0 || dow === 6 ? 8 : 22;
    const dailyCount = Math.floor(baseVolume + rand() * 15);

    for (let i = 0; i < dailyCount; i++) {
      const isBusinessHours = rand() < 0.72;
      const hour = isBusinessHours
        ? 9 + Math.floor(rand() * 9)
        : rand() < 0.5
          ? Math.floor(rand() * 9)
          : 18 + Math.floor(rand() * 6);
      const minute = Math.floor(rand() * 60);
      const agent = AGENTS[Math.floor(rand() * AGENTS.length)];

      conversations.push({
        id: id++,
        agent,
        timestamp: new Date(year, month, day, hour, minute),
      });
    }
  }

  return conversations;
}

function isBusinessHour(date) {
  const h = date.getHours();
  const dow = date.getDay();
  return dow >= 1 && dow <= 5 && h >= 9 && h < 18;
}

export function getMetrics() {
  const now = new Date();
  const conversations = generateConversations();

  const total = conversations.length;

  const byDayOfWeek = DAYS_OF_WEEK.map(day => ({ day, total: 0 }));
  conversations.forEach(c => {
    byDayOfWeek[c.timestamp.getDay()].total += 1;
  });

  let business = 0;
  let outside = 0;
  conversations.forEach(c => {
    if (isBusinessHour(c.timestamp)) business += 1;
    else outside += 1;
  });

  const byAgentMap = {};
  conversations.forEach(c => {
    byAgentMap[c.agent] = (byAgentMap[c.agent] || 0) + 1;
  });
  const byAgent = Object.entries(byAgentMap)
    .map(([agent, total]) => ({ agent, total }))
    .sort((a, b) => b.total - a.total);

  return {
    referenceMonth: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    total,
    byDayOfWeek,
    businessHours: [
      { name: 'Horário comercial', value: business },
      { name: 'Fora do horário', value: outside },
    ],
    byAgent,
  };
}

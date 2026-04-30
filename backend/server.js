const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;
const DIST_DIR = path.join(__dirname, '..', 'frontend', 'dist');

app.use(cors());
app.use(express.json());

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
    const date = new Date(year, month, day);
    const dow = date.getDay();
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
        timestamp: new Date(year, month, day, hour, minute).toISOString(),
      });
    }
  }

  return conversations;
}

const conversations = generateConversations();

function isBusinessHour(date) {
  const h = date.getHours();
  const dow = date.getDay();
  return dow >= 1 && dow <= 5 && h >= 9 && h < 18;
}

app.get('/api/metrics', (req, res) => {
  const now = new Date();
  const monthConversations = conversations.filter(c => {
    const d = new Date(c.timestamp);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });

  const total = monthConversations.length;

  const byDayOfWeek = DAYS_OF_WEEK.map(name => ({ day: name, total: 0 }));
  monthConversations.forEach(c => {
    const dow = new Date(c.timestamp).getDay();
    byDayOfWeek[dow].total += 1;
  });

  let business = 0;
  let outside = 0;
  monthConversations.forEach(c => {
    if (isBusinessHour(new Date(c.timestamp))) business += 1;
    else outside += 1;
  });

  const byAgentMap = {};
  monthConversations.forEach(c => {
    byAgentMap[c.agent] = (byAgentMap[c.agent] || 0) + 1;
  });
  const byAgent = Object.entries(byAgentMap)
    .map(([agent, total]) => ({ agent, total }))
    .sort((a, b) => b.total - a.total);

  res.json({
    referenceMonth: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    total,
    byDayOfWeek,
    businessHours: [
      { name: 'Horário comercial', value: business },
      { name: 'Fora do horário', value: outside },
    ],
    byAgent,
  });
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => res.sendFile(path.join(DIST_DIR, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`CRM rodando em http://localhost:${PORT}`);
});

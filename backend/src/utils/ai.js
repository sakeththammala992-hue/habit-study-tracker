// AI layer. With AI_API_KEY set, calls the configured provider. Without it,
// uses a transparent local engine that analyses only the user's stored
// records. Local output is always labelled `source: "local"` so the UI can
// say it is rule-based, never pretending to be a live model.
// Uses the global fetch available in Node 18+ — no extra HTTP dependency.
async function callProvider(prompt) {
  if (!process.env.AI_API_KEY) return null;
  const res = await fetch(process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a supportive habit and study coach. Be specific, kind and realistic. Never give medical or psychological advice. Never encourage overwork.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });
  if (!res.ok) throw new Error(`AI provider error: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || null;
}

function localCoachAdvice(summary) {
  const tips = [];
  if (summary.missedHabits.length) {
    tips.push(`Your most-missed habit is "${summary.missedHabits[0].name}" (${summary.missedHabits[0].missed} missed days). Try a smaller target — e.g. 10 minutes instead of the full session — until the streak holds for a week, then build up.`);
  }
  if (summary.dailyPercent < 50) tips.push('Your daily completion is below 50%. Pick one habit to protect each morning before anything else.');
  if (summary.bestDay) tips.push(`${summary.bestDay.day} is your most productive day (${summary.bestDay.percent}% complete). Schedule your hardest study on that weekday.`);
  if (!tips.length) tips.push('You are consistent. Keep the same routine and add one small stretch goal this week.');
  return tips;
}

function localPredictions(summary) {
  // Estimates only — clearly labelled by the API response (`type: "estimate"`).
  return {
    type: 'estimate',
    note: 'Estimate based on your past 28 days of stored records, not a guarantee.',
    mostProductiveDay: summary.bestDay?.day || null,
    atRiskHabits: summary.missedHabits.slice(0, 3).map(h => ({ name: h.name, missedDays: h.missed })),
    predictedWeeklyPercent: summary.weeklyAvgPercent,
    suggestion: summary.missedHabits.length
      ? `If nothing changes, "${summary.missedHabits[0].name}" is the habit most likely to be missed again this week.`
      : 'Your current pattern predicts a similar week to last week.',
  };
}

module.exports = { callProvider, localCoachAdvice, localPredictions };

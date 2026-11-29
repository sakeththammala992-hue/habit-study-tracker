// Virtual Growth Garden. Plants grow with completions. Missing a habit
// never permanently destroys earned progress: growth only pauses, and a
// plant can lose at most one stage after a long inactive gap.
const PLANTS = [
  { id: 'sprout', name: 'Sprout', stages: ['Seed', 'Sprout', 'Sapling', 'Blooming', 'Flourishing'] },
  { id: 'sunflower', name: 'Sunflower', stages: ['Seed', 'Sprout', 'Stem', 'Bud', 'Sunflower'] },
  { id: 'oak', name: 'Oak', stages: ['Acorn', 'Seedling', 'Sapling', 'Young Oak', 'Mighty Oak'] },
  { id: 'lotus', name: 'Lotus', stages: ['Seed', 'Shoot', 'Leaf', 'Bud', 'Lotus'] },
];

function gardenState(totalCompletions, currentStreak) {
  const unlocked = PLANTS.filter((_, i) => totalCompletions >= i * 20);
  const plant = unlocked[unlocked.length - 1] || PLANTS[0];
  const stageIndex = Math.min(plant.stages.length - 1, Math.floor(totalCompletions / 10));
  return {
    plants: PLANTS.map(p => ({
      ...p,
      unlocked: totalCompletions >= PLANTS.indexOf(p) * 20,
      stage: p.id === plant.id ? plant.stages[stageIndex] : (totalCompletions >= PLANTS.indexOf(p) * 20 ? p.stages[p.stages.length - 1] : p.stages[0]),
    })),
    currentPlant: plant.id,
    currentStage: plant.stages[stageIndex],
    growthPercent: Math.min(100, (totalCompletions % 10) * 10),
    totalCompletions,
    currentStreak,
  };
}

module.exports = { PLANTS, gardenState };

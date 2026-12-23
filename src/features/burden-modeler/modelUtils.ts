import {
  burdenCategories,
  burdenDrivers,
  MAX_DRIVER_SCORE,
  SEGMENT_IMBALANCE_THRESHOLD,
} from "./config";
import type {
  BurdenCategoryId,
  BurdenModelResult,
  BurdenRatings,
  CategoryScore,
  DriverScore,
} from "./types";

const clampRating = (value: number) => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), MAX_DRIVER_SCORE);
};

const burdenLevelForIndex = (
  burdenIndex: number,
): BurdenModelResult["burdenLevel"] => {
  if (burdenIndex < 35) return "Healthy";
  if (burdenIndex < 70) return "Watch";
  return "Overloaded";
};

const indexFor = (weightedScores: number[], maxWeightedScore: number) => {
  if (maxWeightedScore <= 0) return 0;
  const sum = weightedScores.reduce((total, score) => total + score, 0);
  return Math.min(100, Math.max(0, Math.round((sum / maxWeightedScore) * 100)));
};

export const buildDefaultRatings = (): BurdenRatings => {
  return burdenDrivers.reduce<BurdenRatings>((ratings, driver) => {
    ratings[driver.id] = 5;
    return ratings;
  }, {} as BurdenRatings);
};

export const calculateBurdenModel = (
  ratings: BurdenRatings,
): BurdenModelResult => {
  const totalWeight = burdenDrivers.reduce(
    (sum, driver) => sum + driver.weight,
    0,
  );
  const maxWeightedScore = totalWeight * MAX_DRIVER_SCORE;

  const weightedScores = burdenDrivers.map(
    (driver) => clampRating(ratings[driver.id] ?? 0) * driver.weight,
  );
  const burdenIndex = indexFor(weightedScores, maxWeightedScore);

  const driverScores: DriverScore[] = burdenDrivers.map((driver, position) => ({
    id: driver.id,
    label: driver.label,
    category: driver.category,
    rating: clampRating(ratings[driver.id] ?? 0),
    weightedScore: weightedScores[position],
    // The index as rated, less the index with this driver at zero, so the
    // figure matches what the reader sees on moving the slider to zero.
    reliefEstimate:
      burdenIndex -
      indexFor(
        weightedScores.map((score, index) => (index === position ? 0 : score)),
        maxWeightedScore,
      ),
    mitigations: driver.mitigations,
  }));

  const rawCategoryScores = burdenCategories.map<
    Omit<CategoryScore, "delta" | "isImbalanced">
  >((category) => {
    const categoryDrivers = driverScores.filter(
      (driver) => driver.category === category.id,
    );
    const categoryWeight = categoryDrivers.reduce(
      (sum, driver) => sum + driver.weightedScore,
      0,
    );
    const categoryMaxWeight = burdenDrivers
      .filter((driver) => driver.category === category.id)
      .reduce((sum, driver) => sum + driver.weight * MAX_DRIVER_SCORE, 0);

    return {
      id: category.id,
      label: category.label,
      value:
        categoryMaxWeight > 0
          ? Math.min(
              100,
              Math.max(
                0,
                Math.round((categoryWeight / categoryMaxWeight) * 100),
              ),
            )
          : 0,
    };
  });
  const averageCategoryValue =
    rawCategoryScores.length > 0
      ? rawCategoryScores.reduce((sum, score) => sum + score.value, 0) /
        rawCategoryScores.length
      : 0;
  const categoryScores = rawCategoryScores.map<CategoryScore>((score) => {
    const delta = Math.round(score.value - averageCategoryValue);
    return {
      ...score,
      delta,
      isImbalanced: Math.abs(delta) >= SEGMENT_IMBALANCE_THRESHOLD,
    };
  });

  const topSegments = categoryScores
    .slice()
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  const hotspots = driverScores
    .slice()
    .sort((a, b) => b.weightedScore - a.weightedScore)
    .slice(0, 3);

  return {
    burdenIndex,
    burdenLevel: burdenLevelForIndex(burdenIndex),
    categoryScores,
    hotspots,
    topSegments,
  };
};

export const categoryDescription = (categoryId: BurdenCategoryId) =>
  burdenCategories.find((category) => category.id === categoryId)
    ?.description ?? "";

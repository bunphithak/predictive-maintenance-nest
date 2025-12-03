import {
  DataPoint,
  RegressionResult,
} from '../interfaces/linear-regression.interface';

/**
 * Calculate Linear Regression (y = mx + c)
 * Returns slope (m) and intercept (c)
 *
 * Formula:
 * m = (n * Σxy - Σx * Σy) / (n * Σx² - (Σx)²)
 * c = (Σy - m * Σx) / n
 */
export function calculateLinearRegression(
  dataPoints: DataPoint[],
): RegressionResult {
  const n = dataPoints.length;

  if (n === 0) {
    throw new Error('No data points available for calculation');
  }

  if (n === 1) {
    return { slope: 0, intercept: dataPoints[0].y };
  }

  // Calculate sums
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  for (const point of dataPoints) {
    sumX += point.x;
    sumY += point.y;
    sumXY += point.x * point.y;
    sumX2 += point.x * point.x;
  }

  // Calculate slope (m) and intercept (c)
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

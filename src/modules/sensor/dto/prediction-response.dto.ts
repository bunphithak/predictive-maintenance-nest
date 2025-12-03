export class PredictionResponseDto {
  predictedFailureTime: string;
  remainingTime: string;
  remainingHours: number;
  currentTemperature: number;
  threshold: number;
  dataPoints: number;
  slope: number;
  intercept: number;
  message: string;
}

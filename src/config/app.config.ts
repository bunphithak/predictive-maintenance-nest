export const appConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Machine thresholds
  temperatureThreshold: parseInt(
    process.env.TEMPERATURE_THRESHOLD || '100',
    10,
  ),

  // Prediction settings
  predictionDataPoints: 10, // Number of latest data points to use for prediction
};

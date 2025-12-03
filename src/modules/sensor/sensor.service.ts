import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SensorData } from '../../database/entities/sensor-data.entity';
import { CreateSensorDataDto } from './dto/create-sensor-data.dto';
import { PredictionResponseDto } from './dto/prediction-response.dto';
import { DataPoint } from '../../common/interfaces/linear-regression.interface';
import { calculateLinearRegression } from '../../common/utils/linear-regression.util';
import { formatRemainingTime } from '../../common/utils/time-formatter.util';
import { appConfig } from '../../config/app.config';

@Injectable()
export class SensorService {
  private readonly THRESHOLD = appConfig.temperatureThreshold;
  private readonly DATA_POINTS_LIMIT = appConfig.predictionDataPoints;

  constructor(
    @InjectRepository(SensorData)
    private sensorDataRepository: Repository<SensorData>,
  ) {}

  /**
   * Save sensor data to database
   */
  async createSensorData(
    createSensorDataDto: CreateSensorDataDto,
  ): Promise<SensorData> {
    const sensorData = this.sensorDataRepository.create({
      temperature: createSensorDataDto.temperature,
      timestamp: createSensorDataDto.timestamp
        ? new Date(createSensorDataDto.timestamp)
        : new Date(),
    });
    return await this.sensorDataRepository.save(sensorData);
  }

  /**
   * Get the latest N sensor data points
   */
  async getLatestSensorData(
    limit: number = this.DATA_POINTS_LIMIT,
  ): Promise<SensorData[]> {
    return await this.sensorDataRepository.find({
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  /**
   * Predict when the temperature will reach the threshold
   */
  async getPrediction(): Promise<PredictionResponseDto> {
    const latestData = await this.getLatestSensorData();

    if (latestData.length === 0) {
      throw new Error(
        'No sensor data available. Please add sensor data first.',
      );
    }

    // Reverse to get chronological order (oldest to newest)
    const sortedData = latestData.reverse();

    // Prepare data points for linear regression
    // x = time index (1, 2, 3, ...), y = temperature
    const dataPoints: DataPoint[] = sortedData.map((data, index) => ({
      x: index + 1,
      y: data.temperature,
    }));

    // Calculate linear regression
    const { slope, intercept } = calculateLinearRegression(dataPoints);

    const currentTemperature = sortedData[sortedData.length - 1].temperature;
    const currentTime = sortedData[sortedData.length - 1].timestamp;

    // Check if temperature is already above threshold
    if (currentTemperature >= this.THRESHOLD) {
      return {
        predictedFailureTime: currentTime.toISOString(),
        remainingTime: '0 hours (Machine has already failed!)',
        remainingHours: 0,
        currentTemperature,
        threshold: this.THRESHOLD,
        dataPoints: dataPoints.length,
        slope,
        intercept,
        message: 'Warning: Current temperature is already above the threshold!',
      };
    }

    // Check if temperature is decreasing or stable
    if (slope <= 0) {
      return {
        predictedFailureTime: 'N/A',
        remainingTime: 'Temperature is not increasing (safe)',
        remainingHours: Infinity,
        currentTemperature,
        threshold: this.THRESHOLD,
        dataPoints: dataPoints.length,
        slope,
        intercept,
        message:
          'Temperature trend is stable or decreasing. No failure predicted.',
      };
    }

    // Calculate time intervals (in hours) between data points
    const avgIntervalHours = this.calculateAverageTimeInterval(sortedData);

    // Predict when temperature will reach threshold
    // threshold = slope * x + intercept
    // x = (threshold - intercept) / slope
    const predictedX = (this.THRESHOLD - intercept) / slope;

    // Calculate remaining time units from current position
    const currentX = dataPoints.length;
    const remainingUnits = predictedX - currentX;

    // Convert to hours
    const remainingHours = remainingUnits * avgIntervalHours;

    // Calculate predicted failure time
    const predictedFailureTime = new Date(
      currentTime.getTime() + remainingHours * 60 * 60 * 1000,
    );

    // Format remaining time
    const remainingTimeFormatted = formatRemainingTime(remainingHours);

    return {
      predictedFailureTime: predictedFailureTime.toISOString(),
      remainingTime: remainingTimeFormatted,
      remainingHours: Math.round(remainingHours * 100) / 100,
      currentTemperature,
      threshold: this.THRESHOLD,
      dataPoints: dataPoints.length,
      slope,
      intercept,
      message: `Machine is predicted to fail in approximately ${remainingTimeFormatted}`,
    };
  }

  /**
   * Calculate average time interval between data points in hours
   */
  private calculateAverageTimeInterval(sortedData: SensorData[]): number {
    if (sortedData.length < 2) {
      return 1; // Default to 1 hour
    }

    const timeIntervals: number[] = [];
    for (let i = 1; i < sortedData.length; i++) {
      const timeDiff =
        sortedData[i].timestamp.getTime() -
        sortedData[i - 1].timestamp.getTime();
      const hoursDiff = timeDiff / (1000 * 60 * 60); // Convert to hours
      timeIntervals.push(hoursDiff);
    }

    return (
      timeIntervals.reduce((sum, val) => sum + val, 0) / timeIntervals.length
    );
  }

  /**
   * Get all sensor data (for debugging)
   */
  async getAllSensorData(): Promise<SensorData[]> {
    return await this.sensorDataRepository.find({
      order: { timestamp: 'ASC' },
    });
  }

  /**
   * Clear all sensor data (for testing)
   */
  async clearAllData(): Promise<{ deleted: number }> {
    const result = await this.sensorDataRepository.delete({});
    return { deleted: result.affected || 0 };
  }
}

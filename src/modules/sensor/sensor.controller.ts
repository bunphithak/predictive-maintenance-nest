import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Delete,
} from '@nestjs/common';
import { SensorService } from './sensor.service';
import { CreateSensorDataDto } from './dto/create-sensor-data.dto';
import { PredictionResponseDto } from './dto/prediction-response.dto';
import { SensorData } from '../../database/entities/sensor-data.entity';

@Controller('api')
export class SensorController {
  constructor(private readonly sensorService: SensorService) {}

  /**
   * POST /api/sensor-data
   * Add new sensor data
   */
  @Post('sensor-data')
  @HttpCode(HttpStatus.CREATED)
  async createSensorData(
    @Body() createSensorDataDto: CreateSensorDataDto,
  ): Promise<SensorData> {
    return await this.sensorService.createSensorData(createSensorDataDto);
  }

  /**
   * GET /api/prediction
   * Get prediction of machine failure
   */
  @Get('prediction')
  async getPrediction(): Promise<PredictionResponseDto> {
    return await this.sensorService.getPrediction();
  }

  /**
   * GET /api/sensor-data
   * Get all sensor data (for debugging)
   */
  @Get('sensor-data')
  async getAllSensorData(): Promise<SensorData[]> {
    return await this.sensorService.getAllSensorData();
  }

  /**
   * DELETE /api/sensor-data
   * Clear all sensor data (for testing)
   */
  @Delete('sensor-data')
  async clearAllData(): Promise<{ deleted: number; message: string }> {
    const result = await this.sensorService.clearAllData();
    return {
      ...result,
      message: `Deleted ${result.deleted} records`,
    };
  }
}

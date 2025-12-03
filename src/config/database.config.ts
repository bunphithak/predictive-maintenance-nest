import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { SensorData } from '../database/entities/sensor-data.entity';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'sqlite',
  database: process.env.DATABASE_PATH || 'predictive-maintenance.db',
  entities: [SensorData],
  synchronize: process.env.NODE_ENV !== 'production', // Auto-create tables (disable in production)
  logging: process.env.NODE_ENV === 'development',
};

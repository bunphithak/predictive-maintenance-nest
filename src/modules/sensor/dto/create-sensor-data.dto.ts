import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSensorDataDto {
  @IsNumber()
  temperature: number;

  @IsOptional()
  @IsString()
  timestamp?: string;
}

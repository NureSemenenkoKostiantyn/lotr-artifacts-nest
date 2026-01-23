import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ArtifactEventType } from '../artifact-event.schema';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ArtifactEventCreateDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  artifactId: number;

  @ApiProperty({ enum: ArtifactEventType, example: ArtifactEventType.FOUND })
  @IsNotEmpty()
  @IsEnum(ArtifactEventType)
  eventType: ArtifactEventType;

  @ApiProperty({ example: '2024-01-01T12:00:00.000Z' })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  eventDateTime: Date;

  @ApiPropertyOptional({ maxLength: 1000, example: 'Found near Rivendell.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({ maxLength: 255, example: 'Rivendell' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;
}

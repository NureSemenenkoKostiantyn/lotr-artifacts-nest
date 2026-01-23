import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ArtifactEventType } from '../artifact-event.schema';

export class ArtifactEventUpdateDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  artifactId?: number;

  @IsOptional()
  @IsEnum(ArtifactEventType)
  eventType?: ArtifactEventType;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  eventDateTime?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;
}

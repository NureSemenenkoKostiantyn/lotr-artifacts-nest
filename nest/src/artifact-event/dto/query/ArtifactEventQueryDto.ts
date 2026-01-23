import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { BaseQueryDto } from '../../../common/dto/BaseQueryDto';
import { ArtifactEventType } from '../../artifact-event.schema';

export class ArtifactEventQueryDto extends BaseQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  artifactId?: number;

  @IsOptional()
  @IsEnum(ArtifactEventType)
  eventType?: ArtifactEventType;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;
}

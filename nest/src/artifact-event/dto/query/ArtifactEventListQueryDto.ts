import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class ArtifactEventListQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  artifactId: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  from: number = 0;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  size: number = 10;
}

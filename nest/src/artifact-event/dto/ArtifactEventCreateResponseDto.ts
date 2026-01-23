import { ApiProperty } from '@nestjs/swagger';

export class ArtifactEventCreateResponseDto {
  @ApiProperty({ example: '6791c2a0a4b7f5c2d3e4f5a6' })
  id: string;
}

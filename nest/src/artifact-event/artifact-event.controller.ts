import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ArtifactEventService } from './artifact-event.service';
import { ArtifactEventCreateDto } from './dto/ArtifactEventCreateDto';
import { ArtifactEventCreateResponseDto } from './dto/ArtifactEventCreateResponseDto';
import { ArtifactEventListQueryDto } from './dto/query/ArtifactEventListQueryDto';
import { ArtifactEventCountsDto } from './dto/ArtifactEventCountsDto';
import { ArtifactEvent } from './artifact-event.schema';

@ApiTags('Artifact Events')
@Controller('artifact-event')
export class ArtifactEventController {
  constructor(private readonly artifactEventService: ArtifactEventService) {}

  @Get()
  @ApiOperation({
    summary: 'List artifact events for a single artifact (latest first)',
  })
  @ApiQuery({ name: 'artifactId', required: true, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  @ApiQuery({ name: 'from', required: false, type: Number })
  @ApiOkResponse({ type: ArtifactEvent, isArray: true })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  async listByArtifact(
    @Query() query: ArtifactEventListQueryDto,
  ): Promise<ArtifactEvent[]> {
    return this.artifactEventService.listByArtifact(query);
  }

  @Post('/_counts')
  @ApiOperation({
    summary: 'Count artifact events for provided artifact ids',
  })
  @ApiOkResponse({
    schema: {
      type: 'object',
      additionalProperties: { type: 'number' },
      example: { '1': 5, '2': 2, '3': 0 },
    },
  })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  @ApiServiceUnavailableResponse({ description: 'Artifact service unavailable' })
  async countByArtifact(
    @Body() body: ArtifactEventCountsDto,
  ): Promise<Record<string, number>> {
    return this.artifactEventService.countByArtifact(body);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create artifact event' })
  @ApiBody({ type: ArtifactEventCreateDto })
  @ApiCreatedResponse({ type: ArtifactEventCreateResponseDto })
  @ApiBadRequestResponse({ description: 'Validation failed or artifact not found' })
  @ApiServiceUnavailableResponse({ description: 'Artifact service unavailable' })
  async create(
    @Body() data: ArtifactEventCreateDto,
  ): Promise<ArtifactEventCreateResponseDto> {
    const id = await this.artifactEventService.create(data);
    return { id };
  }
}

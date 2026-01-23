import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ArtifactEventRepository } from './artifact-event.repository';
import { ArtifactEventCreateDto } from './dto/ArtifactEventCreateDto';
import { ArtifactEventListQueryDto } from './dto/query/ArtifactEventListQueryDto';
import { ArtifactEvent } from './artifact-event.schema';
import { ArtifactEventCountsDto } from './dto/ArtifactEventCountsDto';

@Injectable()
export class ArtifactEventService {
  constructor(
    private readonly repository: ArtifactEventRepository,
    private readonly configService: ConfigService,
  ) {}

  async create(data: ArtifactEventCreateDto): Promise<string> {
    await this.assertArtifactExists(data.artifactId);
    return this.repository.create(data);
  }

  async listByArtifact(
    query: ArtifactEventListQueryDto,
  ): Promise<ArtifactEvent[]> {
    return this.repository.listByArtifact(
      query.artifactId,
      query.from,
      query.size,
    );
  }

  async countByArtifact(
    body: ArtifactEventCountsDto,
  ): Promise<Record<string, number>> {
    return this.repository.countByArtifactIds(body.artifactIds);
  }

  private async assertArtifactExists(artifactId: number): Promise<void> {
    const baseUrl = this.configService.get<string>(
      'ARTIFACTS_SERVICE_URL',
      'http://spring:8080',
    );
    const url = `${baseUrl.replace(/\/+$/, '')}/api/artifact/${artifactId}`;

    let response: Response;
    try {
      response = await fetch(url);
    } catch (error) {
      throw new ServiceUnavailableException('Artifact service is unavailable');
    }

    if (response.status === 404) {
      throw new BadRequestException(
        `Artifact with id '${artifactId}' not found`,
      );
    }

    if (!response.ok) {
      throw new ServiceUnavailableException('Failed to validate artifact');
    }
  }
}

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ArtifactEvent,
  ArtifactEventDocument,
} from './artifact-event.schema';
import { ArtifactEventCreateDto } from './dto/ArtifactEventCreateDto';
import { ArtifactEventUpdateDto } from './dto/ArtifactEventUpdateDto';
import { ArtifactEventQueryDto } from './dto/query/ArtifactEventQueryDto';

@Injectable()
export class ArtifactEventRepository {
  constructor(
    @InjectModel(ArtifactEvent.name)
    private readonly model: Model<ArtifactEventDocument>,
  ) {}

  async get(id: string): Promise<ArtifactEvent | null> {
    return this.model.findById(id).lean();
  }

  async create(data: ArtifactEventCreateDto): Promise<string> {
    const artifactEvent = await this.model.create(data);
    return artifactEvent.id;
  }

  async update(id: string, data: ArtifactEventUpdateDto): Promise<void> {
    await this.model.updateOne({ _id: id }, { $set: data });
  }

  async filter(query: ArtifactEventQueryDto): Promise<ArtifactEvent[]> {
    const { artifactId, eventType, location, skip, limit } = query;

    return this.model
      .find({
        ...(artifactId && { artifactId }),
        ...(eventType && { eventType }),
        ...(location && { location }),
      })
      .sort({ eventDateTime: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async listByArtifact(
    artifactId: number,
    from: number,
    size: number,
  ): Promise<ArtifactEvent[]> {
    return this.model
      .find({ artifactId })
      .sort({ eventDateTime: -1 })
      .skip(from)
      .limit(size)
      .lean();
  }

  async countByArtifactIds(
    artifactIds: number[],
  ): Promise<Record<string, number>> {
    if (artifactIds.length === 0) {
      return {};
    }

    const results = await this.model.aggregate<{ _id: number; count: number }>([
      { $match: { artifactId: { $in: artifactIds } } },
      { $group: { _id: '$artifactId', count: { $sum: 1 } } },
    ]);

    const counts: Record<string, number> = {};
    for (const artifactId of artifactIds) {
      counts[String(artifactId)] = 0;
    }

    for (const result of results) {
      counts[String(result._id)] = result.count;
    }

    return counts;
  }

  async delete(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id);
  }
}

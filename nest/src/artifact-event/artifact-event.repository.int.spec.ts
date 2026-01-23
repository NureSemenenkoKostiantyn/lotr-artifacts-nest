import { Test, TestingModule } from '@nestjs/testing';
import { MongooseModule } from '@nestjs/mongoose';
import { ArtifactEventRepository } from './artifact-event.repository';
import {
  ArtifactEvent,
  ArtifactEventSchema,
  ArtifactEventType,
} from './artifact-event.schema';
import {
  clearDatabase,
  startMongoContainer,
  stopMongoContainer,
} from '../test/mongo.setup';

describe('ArtifactEventRepository (integration)', () => {
  let moduleRef: TestingModule;
  let repository: ArtifactEventRepository;

  beforeAll(async () => {
    const mongoUri = await startMongoContainer();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUri),
        MongooseModule.forFeature([
          { name: ArtifactEvent.name, schema: ArtifactEventSchema },
        ]),
      ],
      providers: [ArtifactEventRepository],
    }).compile();

    repository = moduleRef.get<ArtifactEventRepository>(ArtifactEventRepository);
  });

  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await moduleRef.close();
    await stopMongoContainer();
  });

  it('lists events by artifact in descending order with pagination', async () => {
    const older = new Date('2024-01-01T00:00:00.000Z');
    const middle = new Date('2024-01-02T00:00:00.000Z');
    const newer = new Date('2024-01-03T00:00:00.000Z');

    await repository.create({
      artifactId: 1,
      eventType: ArtifactEventType.FOUND,
      eventDateTime: older,
      description: 'Older event',
    });
    await repository.create({
      artifactId: 1,
      eventType: ArtifactEventType.GIVEN,
      eventDateTime: middle,
    });
    await repository.create({
      artifactId: 1,
      eventType: ArtifactEventType.LOST,
      eventDateTime: newer,
    });

    const firstPage = await repository.listByArtifact(1, 0, 2);
    expect(firstPage).toHaveLength(2);
    expect(firstPage[0].eventDateTime.toISOString()).toBe(
      newer.toISOString(),
    );
    expect(firstPage[1].eventDateTime.toISOString()).toBe(
      middle.toISOString(),
    );

    const secondPage = await repository.listByArtifact(1, 2, 2);
    expect(secondPage).toHaveLength(1);
    expect(secondPage[0].eventDateTime.toISOString()).toBe(
      older.toISOString(),
    );
  });

  it('counts events by artifact ids including zeros', async () => {
    await repository.create({
      artifactId: 1,
      eventType: ArtifactEventType.FORGED,
      eventDateTime: new Date('2024-01-01T00:00:00.000Z'),
    });
    await repository.create({
      artifactId: 1,
      eventType: ArtifactEventType.FOUND,
      eventDateTime: new Date('2024-01-02T00:00:00.000Z'),
    });
    await repository.create({
      artifactId: 2,
      eventType: ArtifactEventType.GIVEN,
      eventDateTime: new Date('2024-01-03T00:00:00.000Z'),
    });

    const counts = await repository.countByArtifactIds([1, 2, 3]);
    expect(counts).toEqual({ '1': 2, '2': 1, '3': 0 });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { ArtifactEventController } from './artifact-event.controller';
import { ArtifactEventService } from './artifact-event.service';
import { ArtifactEventType } from './artifact-event.schema';

describe('ArtifactEventController', () => {
  let controller: ArtifactEventController;
  let service: ArtifactEventService;
  const mockService = {
    listByArtifact: jest.fn(),
    countByArtifact: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ArtifactEventController],
      providers: [
        {
          provide: ArtifactEventService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<ArtifactEventController>(ArtifactEventController);
    service = module.get<ArtifactEventService>(ArtifactEventService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('lists events by artifact', async () => {
    const query = { artifactId: 1, from: 0, size: 10 };
    const events = [{ artifactId: 1 }];
    mockService.listByArtifact.mockResolvedValue(events);

    await expect(controller.listByArtifact(query)).resolves.toEqual(events);
    expect(service.listByArtifact).toHaveBeenCalledWith(query);
  });

  it('counts events by artifact', async () => {
    const body = { artifactIds: [1, 2] };
    const counts = { '1': 2, '2': 0 };
    mockService.countByArtifact.mockResolvedValue(counts);

    await expect(controller.countByArtifact(body)).resolves.toEqual(counts);
    expect(service.countByArtifact).toHaveBeenCalledWith(body);
  });

  it('creates an event and returns id', async () => {
    const dto = {
      artifactId: 5,
      eventType: ArtifactEventType.FOUND,
      eventDateTime: new Date('2024-01-01T12:00:00.000Z'),
      description: 'Near Rivendell',
      location: 'Rivendell',
    };
    mockService.create.mockResolvedValue('event-id');

    await expect(controller.create(dto)).resolves.toEqual({ id: 'event-id' });
    expect(service.create).toHaveBeenCalledWith(dto);
  });
});

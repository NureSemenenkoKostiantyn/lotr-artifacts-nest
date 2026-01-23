import { Test, TestingModule } from '@nestjs/testing';
import { ArtifactEventService } from './artifact-event.service';
import { ArtifactEventRepository } from './artifact-event.repository';
import { ConfigService } from '@nestjs/config';
import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ArtifactEventType } from './artifact-event.schema';

describe('ArtifactEventService', () => {
  let service: ArtifactEventService;
  let repository: ArtifactEventRepository;
  let configService: ConfigService;
  const mockRepository = {
    create: jest.fn(),
    listByArtifact: jest.fn(),
    countByArtifactIds: jest.fn(),
  };
  const mockConfigService = {
    get: jest.fn(),
  };
  const originalFetch = global.fetch;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArtifactEventService,
        {
          provide: ArtifactEventRepository,
          useValue: mockRepository,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<ArtifactEventService>(ArtifactEventService);
    repository = module.get<ArtifactEventRepository>(ArtifactEventRepository);
    configService = module.get<ConfigService>(ConfigService);
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates an event after validating artifact existence', async () => {
    mockConfigService.get.mockReturnValue('http://artifact-service/');
    mockRepository.create.mockResolvedValue('new-id');
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true, status: 200 });

    await expect(
      service.create({
        artifactId: 42,
        eventType: ArtifactEventType.FOUND,
        eventDateTime: new Date('2024-01-01T12:00:00.000Z'),
      }),
    ).resolves.toBe('new-id');

    expect(configService.get).toHaveBeenCalledWith(
      'ARTIFACTS_SERVICE_URL',
      'http://rest:8080',
    );
    expect(global.fetch).toHaveBeenCalledWith(
      'http://artifact-service/api/artifact/42',
    );
    expect(repository.create).toHaveBeenCalled();
  });

  it('throws when artifact service is unavailable', async () => {
    mockConfigService.get.mockReturnValue('http://artifact-service');
    (global.fetch as jest.Mock).mockRejectedValue(new Error('network'));

    await expect(
      service.create({
        artifactId: 1,
        eventType: ArtifactEventType.FOUND,
        eventDateTime: new Date('2024-01-01T12:00:00.000Z'),
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('throws when artifact is not found', async () => {
    mockConfigService.get.mockReturnValue('http://artifact-service');
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 404 });

    await expect(
      service.create({
        artifactId: 7,
        eventType: ArtifactEventType.FOUND,
        eventDateTime: new Date('2024-01-01T12:00:00.000Z'),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('throws when artifact validation fails', async () => {
    mockConfigService.get.mockReturnValue('http://artifact-service');
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 500 });

    await expect(
      service.create({
        artifactId: 7,
        eventType: ArtifactEventType.FOUND,
        eventDateTime: new Date('2024-01-01T12:00:00.000Z'),
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('lists events by artifact', async () => {
    const events = [{ artifactId: 2 }];
    mockRepository.listByArtifact.mockResolvedValue(events);

    await expect(
      service.listByArtifact({ artifactId: 2, from: 0, size: 5 }),
    ).resolves.toEqual(events);
    expect(repository.listByArtifact).toHaveBeenCalledWith(2, 0, 5);
  });

  it('counts events by artifact ids', async () => {
    const counts = { '1': 2, '2': 0 };
    mockRepository.countByArtifactIds.mockResolvedValue(counts);

    await expect(
      service.countByArtifact({ artifactIds: [1, 2] }),
    ).resolves.toEqual(counts);
    expect(repository.countByArtifactIds).toHaveBeenCalledWith([1, 2]);
  });
});

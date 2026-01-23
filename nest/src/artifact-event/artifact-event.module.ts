import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ArtifactEventService } from './artifact-event.service';
import { ArtifactEventController } from './artifact-event.controller';
import { ArtifactEventRepository } from './artifact-event.repository';
import { ArtifactEvent, ArtifactEventSchema } from './artifact-event.schema';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      {
        name: ArtifactEvent.name,
        schema: ArtifactEventSchema,
      },
    ]),
  ],
  providers: [ArtifactEventService, ArtifactEventRepository],
  controllers: [ArtifactEventController],
})
export class ArtifactEventModule {}

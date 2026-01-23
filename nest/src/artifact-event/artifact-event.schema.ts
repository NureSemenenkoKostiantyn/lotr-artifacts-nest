import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ArtifactEventType {
  FORGED = 'FORGED',
  FOUND = 'FOUND',
  GIVEN = 'GIVEN',
  STOLEN = 'STOLEN',
  LOST = 'LOST',
  DESTROYED = 'DESTROYED',
}

export type ArtifactEventDocument = ArtifactEvent & Document;

@Schema({ collection: 'artifact_event' })
export class ArtifactEvent {
  @Prop({ required: true })
  artifactId: number;

  @Prop({
    required: true,
    enum: ArtifactEventType,
  })
  eventType: ArtifactEventType;

  @Prop({ required: true })
  eventDateTime: Date;

  @Prop({ maxlength: 1000 })
  description?: string;

  @Prop({ maxlength: 255 })
  location?: string;
}

export const ArtifactEventSchema = SchemaFactory.createForClass(ArtifactEvent);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AtsRequestDocument = HydratedDocument<AtsRequest>;

class AtsBreakdown {
  @Prop({ required: true })
  profileCompleteness: number;

  @Prop({ required: true })
  experienceDepth: number;

  @Prop({ required: true })
  educationDepth: number;

  @Prop({ required: true })
  projectDepth: number;

  @Prop({ required: true })
  keywordMatch: number;
}

@Schema({ timestamps: true })
export class AtsRequest {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  fileSize: number;

  @Prop({ default: '' })
  jobDescription: string;

  @Prop({ required: true })
  rawText: string;

  @Prop({ type: Object, required: true })
  structuredData: Record<string, unknown>;

  @Prop({ required: true })
  overallScore: number;

  @Prop({ type: AtsBreakdown, required: true })
  breakdown: AtsBreakdown;

  @Prop({ type: [String], default: [] })
  recommendations: string[];

  createdAt: Date;
  updatedAt: Date;
}

export const AtsRequestSchema = SchemaFactory.createForClass(AtsRequest);

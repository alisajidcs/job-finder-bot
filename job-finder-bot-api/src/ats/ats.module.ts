import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module';
import { AtsController } from './ats.controller';
import { AtsService } from './ats.service';
import { AtsRequest, AtsRequestSchema } from './schemas/ats-request.schema';
import { AtsScoreService } from './services/ats-score.service';
import { PdfCvParserService } from './services/pdf-cv-parser.service';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: AtsRequest.name, schema: AtsRequestSchema },
    ]),
  ],
  controllers: [AtsController],
  providers: [AtsService, PdfCvParserService, AtsScoreService],
})
export class AtsModule {}

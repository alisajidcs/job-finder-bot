import {
  Injectable,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import { AnalyzeCvDto } from './dto/analyze-cv.dto';
import { AtsRequest, AtsRequestDocument } from './schemas/ats-request.schema';
import { AtsScoreService } from './services/ats-score.service';
import { PdfCvParserService } from './services/pdf-cv-parser.service';

@Injectable()
export class AtsService {
  constructor(
    @InjectModel(AtsRequest.name)
    private readonly atsRequestModel: Model<AtsRequestDocument>,
    private readonly usersService: UsersService,
    private readonly pdfCvParserService: PdfCvParserService,
    private readonly atsScoreService: AtsScoreService,
  ) {}

  async analyzeCv(
    userId: string,
    file: Express.Multer.File,
    body: AnalyzeCvDto,
  ) {
    if (file.mimetype !== 'application/pdf') {
      throw new UnsupportedMediaTypeException(
        'Only PDF is supported right now. Parser interface is designed to support DOCX later.',
      );
    }

    await this.usersService.findById(userId);

    const rawText = await this.pdfCvParserService.extractText(file.buffer);
    const structuredData =
      this.pdfCvParserService.extractStructuredData(rawText);
    const scoreResult = this.atsScoreService.evaluate(
      structuredData,
      rawText,
      body.jobDescription,
    );

    const created = await this.atsRequestModel.create({
      userId: new Types.ObjectId(userId),
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      jobDescription: body.jobDescription ?? '',
      rawText,
      structuredData: structuredData as unknown as Record<string, unknown>,
      overallScore: scoreResult.overallScore,
      breakdown: scoreResult.breakdown,
      recommendations: scoreResult.recommendations,
    });
    const record = created as AtsRequestDocument;

    return {
      id: record.id,
      score: {
        overallScore: scoreResult.overallScore,
        breakdown: scoreResult.breakdown,
        recommendations: scoreResult.recommendations,
      },
      extractedCv: structuredData,
      metadata: {
        fileName: record.fileName,
        fileSize: record.fileSize,
        mimeType: record.mimeType,
        createdAt: record.createdAt,
      },
    };
  }

  async getHistory(userId: string, page: number, limit: number) {
    await this.usersService.findById(userId);

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.atsRequestModel
        .find({ userId: new Types.ObjectId(userId) })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('fileName mimeType fileSize overallScore breakdown createdAt')
        .lean()
        .exec(),
      this.atsRequestModel.countDocuments({
        userId: new Types.ObjectId(userId),
      }),
    ]);

    return { data, page, limit, total };
  }

  async getHistoryById(userId: string, requestId: string) {
    await this.usersService.findById(userId);

    const record = await this.atsRequestModel
      .findOne({
        _id: new Types.ObjectId(requestId),
        userId: new Types.ObjectId(userId),
      })
      .lean()
      .exec();

    if (!record) {
      throw new NotFoundException('ATS request not found');
    }

    return record;
  }
}

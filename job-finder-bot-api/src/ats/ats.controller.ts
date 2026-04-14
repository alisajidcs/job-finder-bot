import {
  Body,
  Controller,
  Get,
  Param,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AnalyzeCvDto } from './dto/analyze-cv.dto';
import { ListAtsHistoryQueryDto } from './dto/list-ats-history-query.dto';
import {
  AtsAnalyzeResponseDto,
  AtsHistoryDetailResponseDto,
  AtsHistoryListResponseDto,
} from './dto/ats-response.dto';
import { AtsService } from './ats.service';

interface RequestUser {
  userId: string;
}

@ApiTags('ATS')
@ApiBearerAuth()
@Controller('ats')
export class AtsController {
  constructor(private readonly atsService: AtsService) {}

  @Post('analyze')
  @ApiOperation({ summary: 'Analyze uploaded CV against ATS heuristics' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'CV file in PDF format',
        },
        jobDescription: {
          type: 'string',
          description: 'Optional target job description',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({ status: 201, type: AtsAnalyzeResponseDto })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 8 * 1024 * 1024,
      },
      fileFilter: (_req, file, cb) => {
        if (file.mimetype !== 'application/pdf') {
          cb(new Error('Only PDF file upload is allowed'), false);
          return;
        }

        cb(null, true);
      },
    }),
  )
  analyzeCv(
    @CurrentUser() user: RequestUser,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
    @Body() body: AnalyzeCvDto,
  ) {
    return this.atsService.analyzeCv(user.userId, file, body);
  }

  @Get('history')
  @ApiOperation({ summary: 'List ATS analyses for the current user' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiResponse({ status: 200, type: AtsHistoryListResponseDto })
  getHistory(
    @CurrentUser() user: RequestUser,
    @Query() query: ListAtsHistoryQueryDto,
  ) {
    return this.atsService.getHistory(user.userId, query.page, query.limit);
  }

  @Get('history/:requestId')
  @ApiOperation({ summary: 'Get ATS analysis detail by request ID' })
  @ApiParam({ name: 'requestId', type: String })
  @ApiResponse({ status: 200, type: AtsHistoryDetailResponseDto })
  getHistoryById(
    @CurrentUser() user: RequestUser,
    @Param('requestId') requestId: string,
  ) {
    return this.atsService.getHistoryById(user.userId, requestId);
  }
}

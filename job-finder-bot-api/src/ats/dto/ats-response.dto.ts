import { ApiProperty } from '@nestjs/swagger';

class AtsBreakdownDto {
  @ApiProperty({ example: 18 })
  profileCompleteness: number;

  @ApiProperty({ example: 24 })
  experienceDepth: number;

  @ApiProperty({ example: 12 })
  educationDepth: number;

  @ApiProperty({ example: 10 })
  projectDepth: number;

  @ApiProperty({ example: 11 })
  keywordMatch: number;
}

class AtsScoreDto {
  @ApiProperty({ example: 75 })
  overallScore: number;

  @ApiProperty({ type: AtsBreakdownDto })
  breakdown: AtsBreakdownDto;

  @ApiProperty({
    type: [String],
    example: ['Align CV terminology with the target job description keywords.'],
  })
  recommendations: string[];
}

class CvExperienceDto {
  @ApiProperty({ example: 'Acme Corp' })
  companyName: string;

  @ApiProperty({ example: '2021' })
  startDate: string;

  @ApiProperty({ example: '2024' })
  endDate: string;

  @ApiProperty({
    type: [String],
    example: ['Built REST APIs', 'Optimized queries'],
  })
  descriptions: string[];

  @ApiProperty({ example: 'Lahore' })
  location: string;
}

class CvProjectDto {
  @ApiProperty({ example: 'Job Finder Bot' })
  name: string;

  @ApiProperty({ type: [String], example: ['Built ATS scoring service'] })
  descriptions: string[];

  @ApiProperty({ example: '2023' })
  startDate: string;

  @ApiProperty({ example: '2024' })
  endDate: string;

  @ApiProperty({ example: 'Remote' })
  location: string;
}

class CvEducationDto {
  @ApiProperty({ example: 'BS Computer Science' })
  name: string;

  @ApiProperty({ example: 'FAST NUCES' })
  university: string;

  @ApiProperty({ example: '2018' })
  startDate: string;

  @ApiProperty({ example: '2022' })
  endDate: string;

  @ApiProperty({ type: [String], example: ['Final year project in NLP'] })
  descriptions: string[];
}

class StructuredCvDataDto {
  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: 'Backend Engineer' })
  title: string;

  @ApiProperty({ example: 'Backend engineer focused on scalable APIs.' })
  bio: string;

  @ApiProperty({ example: 'Lahore, Pakistan' })
  location: string;

  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @ApiProperty({ example: '+923001234567' })
  phone: string;

  @ApiProperty({ example: 'Street 123, City' })
  address: string;

  @ApiProperty({ type: [CvExperienceDto] })
  experiences: CvExperienceDto[];

  @ApiProperty({ type: [CvProjectDto] })
  projects: CvProjectDto[];

  @ApiProperty({ type: [String], example: ['English', 'Urdu'] })
  language: string[];

  @ApiProperty({ type: [CvEducationDto] })
  education: CvEducationDto[];
}

class AtsAnalyzeMetadataDto {
  @ApiProperty({ example: 'resume.pdf' })
  fileName: string;

  @ApiProperty({ example: 239284 })
  fileSize: number;

  @ApiProperty({ example: 'application/pdf' })
  mimeType: string;

  @ApiProperty({ example: '2026-04-14T10:20:30.000Z' })
  createdAt: Date;
}

export class AtsAnalyzeResponseDto {
  @ApiProperty({ example: '67f0f8f8b8c97a5a54a6a123' })
  id: string;

  @ApiProperty({ type: AtsScoreDto })
  score: AtsScoreDto;

  @ApiProperty({ type: StructuredCvDataDto })
  extractedCv: StructuredCvDataDto;

  @ApiProperty({ type: AtsAnalyzeMetadataDto })
  metadata: AtsAnalyzeMetadataDto;
}

export class AtsHistoryItemDto {
  @ApiProperty({ example: '67f0f8f8b8c97a5a54a6a123' })
  _id: string;

  @ApiProperty({ example: 'resume.pdf' })
  fileName: string;

  @ApiProperty({ example: 'application/pdf' })
  mimeType: string;

  @ApiProperty({ example: 239284 })
  fileSize: number;

  @ApiProperty({ example: 75 })
  overallScore: number;

  @ApiProperty({ type: AtsBreakdownDto })
  breakdown: AtsBreakdownDto;

  @ApiProperty({ example: '2026-04-14T10:20:30.000Z' })
  createdAt: Date;
}

export class AtsHistoryListResponseDto {
  @ApiProperty({ type: [AtsHistoryItemDto] })
  data: AtsHistoryItemDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 13 })
  total: number;
}

export class AtsHistoryDetailResponseDto {
  @ApiProperty({ example: '67f0f8f8b8c97a5a54a6a123' })
  _id: string;

  @ApiProperty({ example: '67f0f8f8b8c97a5a54a6afff' })
  userId: string;

  @ApiProperty({ example: 'resume.pdf' })
  fileName: string;

  @ApiProperty({ example: 'application/pdf' })
  mimeType: string;

  @ApiProperty({ example: 239284 })
  fileSize: number;

  @ApiProperty({
    example:
      'Looking for a backend engineer with NestJS and MongoDB experience.',
  })
  jobDescription: string;

  @ApiProperty({ example: 'Full raw CV text extracted from PDF...' })
  rawText: string;

  @ApiProperty({ type: StructuredCvDataDto })
  structuredData: StructuredCvDataDto;

  @ApiProperty({ example: 75 })
  overallScore: number;

  @ApiProperty({ type: AtsBreakdownDto })
  breakdown: AtsBreakdownDto;

  @ApiProperty({ type: [String] })
  recommendations: string[];

  @ApiProperty({ example: '2026-04-14T10:20:30.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-04-14T10:20:30.000Z' })
  updatedAt: Date;
}

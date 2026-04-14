import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AnalyzeCvDto {
  @ApiPropertyOptional({
    example:
      'Looking for a backend engineer with NestJS and MongoDB experience.',
    maxLength: 5000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  jobDescription?: string;
}

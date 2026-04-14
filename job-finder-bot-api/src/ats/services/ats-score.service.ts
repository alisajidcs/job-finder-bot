import { Injectable } from '@nestjs/common';
import { StructuredCvData } from '../interfaces/cv-structured.interface';

@Injectable()
export class AtsScoreService {
  evaluate(cvData: StructuredCvData, rawText: string, jobDescription?: string) {
    const profileCompleteness = this.calculateProfileCompleteness(cvData);
    const experienceDepth = Math.min(cvData.experiences.length * 12, 30);
    const educationDepth = Math.min(cvData.education.length * 8, 20);
    const projectDepth = Math.min(cvData.projects.length * 5, 15);
    const keywordMatch = this.calculateKeywordMatch(rawText, jobDescription);

    const overallScore = Math.round(
      profileCompleteness +
        experienceDepth +
        educationDepth +
        projectDepth +
        keywordMatch,
    );

    return {
      overallScore: Math.min(overallScore, 100),
      breakdown: {
        profileCompleteness,
        experienceDepth,
        educationDepth,
        projectDepth,
        keywordMatch,
      },
      recommendations: this.buildRecommendations(cvData, keywordMatch),
    };
  }

  private calculateProfileCompleteness(cvData: StructuredCvData): number {
    const checks = [
      Boolean(cvData.name),
      Boolean(cvData.title),
      Boolean(cvData.bio),
      Boolean(cvData.location),
      Boolean(cvData.email),
      Boolean(cvData.phone),
      Boolean(cvData.address),
    ];

    const completedCount = checks.filter(Boolean).length;
    return Math.round((completedCount / checks.length) * 20);
  }

  private calculateKeywordMatch(
    rawText: string,
    jobDescription?: string,
  ): number {
    if (!jobDescription || jobDescription.trim().length === 0) {
      return 0;
    }

    const sourceWords = new Set(
      rawText
        .toLowerCase()
        .split(/[^a-z0-9+#.]+/)
        .filter((word) => word.length > 2),
    );

    const targetWords = Array.from(
      new Set(
        jobDescription
          .toLowerCase()
          .split(/[^a-z0-9+#.]+/)
          .filter((word) => word.length > 2),
      ),
    );

    if (targetWords.length === 0) {
      return 0;
    }

    const matched = targetWords.filter((word) => sourceWords.has(word)).length;
    return Math.round((matched / targetWords.length) * 15);
  }

  private buildRecommendations(
    cvData: StructuredCvData,
    keywordMatch: number,
  ): string[] {
    const recommendations: string[] = [];

    if (!cvData.bio) {
      recommendations.push(
        'Add a concise professional summary to improve profile completeness.',
      );
    }

    if (cvData.experiences.length === 0) {
      recommendations.push(
        'Include at least one work experience entry with impact-focused bullet points.',
      );
    }

    if (cvData.projects.length === 0) {
      recommendations.push(
        'Add relevant projects to strengthen technical evidence.',
      );
    }

    if (keywordMatch < 8) {
      recommendations.push(
        'Align CV terminology with the target job description keywords.',
      );
    }

    return recommendations;
  }
}

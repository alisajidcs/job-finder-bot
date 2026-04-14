import { Injectable } from '@nestjs/common';
import { StructuredCvData } from '../interfaces/cv-structured.interface';

@Injectable()
export class PdfCvParserService {
  async extractText(buffer: Buffer): Promise<string> {
    const pdfModule = await import('pdf-parse');
    const parser = new pdfModule.PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }

  extractStructuredData(rawText: string): StructuredCvData {
    const normalizedText = rawText.replace(/\r/g, '');

    const lines = normalizedText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const email = this.extractMatch(
      normalizedText,
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
    );
    const phone = this.extractMatch(
      normalizedText,
      /(\+?\d{1,3}[\s-]?)?(\(?\d{2,4}\)?[\s-]?)?[\d\s-]{7,15}/,
    );

    const skills = this.extractSectionItems(normalizedText, [
      'languages',
      'skills',
      'technical skills',
    ]);

    return {
      name: lines[0] ?? '',
      title: lines[1] ?? '',
      bio: lines.slice(2, 5).join(' ').slice(0, 500),
      location:
        this.extractLineByKeywords(lines, ['location', 'based in', 'city']) ??
        '',
      email,
      phone,
      address: this.extractLineByKeywords(lines, ['address']) ?? '',
      experiences: this.extractExperienceEntries(normalizedText),
      projects: this.extractProjectEntries(normalizedText),
      language: skills,
      education: this.extractEducationEntries(normalizedText),
    };
  }

  private extractSectionItems(text: string, headings: string[]): string[] {
    const headingPattern = headings.join('|');
    const regex = new RegExp(
      `(?:^|\\n)(?:${headingPattern})\\s*[:\\-]?\\s*([\\s\\S]{0,250})`,
      'i',
    );

    const match = regex.exec(text);
    if (!match || !match[1]) {
      return [];
    }

    return match[1]
      .split(/[,\n|]/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, 20);
  }

  private extractExperienceEntries(text: string) {
    const section = this.extractSection(text, [
      'experience',
      'work experience',
    ]);
    if (!section) {
      return [];
    }

    return section
      .split('\n\n')
      .map((block) => block.trim())
      .filter((block) => block.length > 0)
      .slice(0, 10)
      .map((block) => {
        const lines = block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);

        return {
          companyName: lines[0] ?? '',
          startDate: this.extractMatch(block, /(19|20)\d{2}/) ?? '',
          endDate: this.extractMatch(block, /(19|20)\d{2}|present/i, 2) ?? '',
          descriptions: lines.slice(1, 5),
          location: this.extractLineByKeywords(lines, ['location']) ?? '',
        };
      });
  }

  private extractProjectEntries(text: string) {
    const section = this.extractSection(text, ['projects', 'project']);
    if (!section) {
      return [];
    }

    return section
      .split('\n\n')
      .map((block) => block.trim())
      .filter((block) => block.length > 0)
      .slice(0, 10)
      .map((block) => {
        const lines = block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);

        return {
          name: lines[0] ?? '',
          descriptions: lines.slice(1, 5),
          startDate: this.extractMatch(block, /(19|20)\d{2}/) ?? '',
          endDate: this.extractMatch(block, /(19|20)\d{2}|present/i, 2) ?? '',
          location: this.extractLineByKeywords(lines, ['location']) ?? '',
        };
      });
  }

  private extractEducationEntries(text: string) {
    const section = this.extractSection(text, ['education', 'academic']);
    if (!section) {
      return [];
    }

    return section
      .split('\n\n')
      .map((block) => block.trim())
      .filter((block) => block.length > 0)
      .slice(0, 10)
      .map((block) => {
        const lines = block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);

        return {
          name: lines[0] ?? '',
          university: lines[1] ?? '',
          startDate: this.extractMatch(block, /(19|20)\d{2}/) ?? '',
          endDate: this.extractMatch(block, /(19|20)\d{2}|present/i, 2) ?? '',
          descriptions: lines.slice(2, 6),
        };
      });
  }

  private extractSection(text: string, sectionNames: string[]): string {
    const sectionPattern = sectionNames.join('|');
    const regex = new RegExp(
      `(?:^|\\n)(?:${sectionPattern})\\s*[:\\-]?\\s*([\\s\\S]{0,2500})(?=\\n[A-Z][A-Za-z ]{2,20}[:\\n]|$)`,
      'i',
    );

    const match = regex.exec(text);
    return match?.[1]?.trim() ?? '';
  }

  private extractMatch(text: string, pattern: RegExp, index = 1): string {
    const match = pattern.exec(text);
    if (!match) {
      return '';
    }

    if (index >= match.length) {
      return match[0] ?? '';
    }

    return match[index] ?? '';
  }

  private extractLineByKeywords(
    lines: string[],
    keywords: string[],
  ): string | null {
    const found = lines.find((line) =>
      keywords.some((keyword) => line.toLowerCase().includes(keyword)),
    );

    return found ?? null;
  }
}

import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../common/enums/user-role.enum';

export class UserResponseDto {
  @ApiProperty({ example: '67f0f8f8b8c97a5a54a6a123' })
  id: string;

  @ApiProperty({ example: 'John Doe' })
  fullName: string;

  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @ApiProperty({ enum: UserRole, example: UserRole.USER })
  role: UserRole;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: 'Backend Engineer' })
  title: string;

  @ApiProperty({
    example: 'Backend engineer with 5+ years in Node.js and NestJS.',
  })
  bio: string;

  @ApiProperty({ example: 'Lahore, Pakistan' })
  location: string;

  @ApiProperty({ example: '+923001234567' })
  phone: string;

  @ApiProperty({ example: 'Street 123, City' })
  address: string;

  @ApiProperty({ type: [String], example: ['Node.js', 'NestJS', 'MongoDB'] })
  skills: string[];

  @ApiProperty({ example: '2026-04-14T10:20:30.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-04-14T10:20:30.000Z' })
  updatedAt: Date;
}

export class UsersListResponseDto {
  @ApiProperty({ type: [UserResponseDto] })
  data: UserResponseDto[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 42 })
  total: number;
}

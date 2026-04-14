import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'John Doe',
    maxLength: 120,
    description: 'Full name of the user',
  })
  @IsString()
  @MaxLength(120)
  fullName: string;

  @ApiProperty({
    example: 'john@example.com',
    description: 'User email address',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'strongPassword123',
    minLength: 8,
    maxLength: 72,
    description: 'User password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}

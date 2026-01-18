import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'admin@hospital.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'SUPER_ADMIN' })
  @IsString()
  roleCode: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  staffId?: string;
}

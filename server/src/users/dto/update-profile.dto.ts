import { IsEmail, IsOptional, IsString, IsIn, ValidateIf } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/** Trim and treat empty string as undefined so optional validation passes */
function toOptionalString(value: unknown): string | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  return typeof value === 'string' ? value.trim() : undefined;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'user@hospital.com' })
  @IsOptional()
  @ValidateIf((o) => (o.email ?? '') !== '')
  @IsEmail()
  @Transform(({ value }) => toOptionalString(value))
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  firstName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  lastName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  mobile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  address?: string;

  @ApiPropertyOptional({ example: '1990-01-15' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  dateOfBirth?: string;

  @ApiPropertyOptional({ enum: ['MALE', 'FEMALE', 'OTHER'] })
  @IsOptional()
  @ValidateIf((o) => (o.gender ?? '') !== '')
  @IsIn(['MALE', 'FEMALE', 'OTHER'])
  @Transform(({ value }) => toOptionalString(value))
  gender?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => toOptionalString(value))
  qualification?: string;
}

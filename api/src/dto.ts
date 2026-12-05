import { ArrayNotEmpty, IsArray, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @MinLength(10) phone!: string;
  @IsString() @MinLength(2) name!: string;
  @IsInt() @Min(18) @Max(30) age!: number;
  @IsString() location!: string;
  @IsString() @MinLength(8) password!: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() education?: string;
  @IsOptional() @IsString() employmentStatus?: string;
  @IsOptional() @IsString() careerGoal?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) skills?: string[];
}

export class LoginDto {
  @IsString() phone!: string;
  @IsString() password!: string;
}

export class UpdateProfileDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsInt() @Min(18) @Max(30) age?: number;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() education?: string;
  @IsOptional() @IsString() employmentStatus?: string;
  @IsOptional() @IsString() careerGoal?: string;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) skills?: string[];
}

export class EnrollmentDto {
  @IsString() courseId!: string;
}

export class ProgressDto {
  @IsInt() @Min(0) @Max(100) progress!: number;
}

export class QuizSubmissionDto {
  @IsArray() @ArrayNotEmpty() @IsInt({ each: true }) answers!: number[];
}

export class ApplicationDto {
  @IsString() opportunityId!: string;
  @IsOptional() @IsString() coverLetter?: string;
}


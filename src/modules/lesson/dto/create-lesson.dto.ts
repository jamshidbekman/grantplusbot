import {
  IsString,
  IsOptional,
  IsInt,
  IsUrl,
  Min,
  IsNotEmpty,
} from 'class-validator';

export class CreateLessonDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsInt()
  @Min(0)
  priority?: number;
}

import {
  IsString,
  IsOptional,
  IsInt,
  IsUrl,
  IsUUID,
  Min,
  IsNotEmpty,
} from 'class-validator';

export class CreateMaterialDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsOptional()
  @IsUrl({}, { message: 'file_url must be a valid URL' })
  file_url?: string;
}

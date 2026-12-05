import {
  ArrayMaxSize,
  IsArray,
  IsString,
  Length,
  Matches,
  ValidateIf,
} from 'class-validator';

export class ServiceFormatDto {
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  name!: string;

  @IsString()
  @Length(1, 100)
  @Matches(/\S/)
  length!: string;

  @IsString()
  @Length(1, 1000)
  @Matches(/\S/)
  summary!: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  @Length(1, 250, { each: true })
  @Matches(/\S/, { each: true })
  includes?: string[];
}

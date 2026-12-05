import {
  ArrayMaxSize,
  IsArray,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class ServiceOfferingsDto {
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  heading!: string;

  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Length(1, 250, { each: true })
  @Matches(/\S/, { each: true })
  items!: string[];
}

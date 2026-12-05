import { IsString, Length, Matches } from 'class-validator';

export class ServiceStepDto {
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  title!: string;

  @IsString()
  @Length(1, 1000)
  @Matches(/\S/)
  body!: string;
}

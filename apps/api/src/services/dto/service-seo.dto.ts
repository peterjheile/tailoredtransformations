import { IsString, Length, Matches } from 'class-validator';

export class ServiceSeoDto {
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  title!: string;

  @IsString()
  @Length(1, 320)
  @Matches(/\S/)
  description!: string;
}

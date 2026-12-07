import { IsString, Length, Matches } from 'class-validator';

export class ServiceImageDto {
  @IsString()
  @Length(1, 250)
  @Matches(/\S/)
  alt!: string;
}

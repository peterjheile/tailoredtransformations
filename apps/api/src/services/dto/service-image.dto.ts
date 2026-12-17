import { Transform } from 'class-transformer';
import { IsString, Length, Matches } from 'class-validator';

export class ServiceImageDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 250)
  @Matches(/\S/)
  alt!: string;
}

import { Transform } from 'class-transformer';
import {
  Equals,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class CreateInquiryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => {
    if (typeof value !== 'string') {
      return value;
    }

    return value.trim() || null;
  })
  @ValidateIf(
    (dto: CreateInquiryDto) =>
      dto.preferredContact === 'phone' ||
      (dto.phone !== undefined && dto.phone !== null),
  )
  @IsString()
  @MaxLength(30)
  @Matches(/^[+()\d\s.-]+$/, {
    message: 'Phone number contains invalid characters.',
  })
  @Matches(/(?:\D*\d){7}/, {
    message: 'Phone number must contain at least 7 digits.',
  })
  phone?: string | null;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(120)
  organization?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  service?: string | null;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(20, 4000)
  message!: string;

  @IsIn(['email', 'phone'])
  preferredContact!: 'email' | 'phone';

  @Equals(true, {
    message: 'Privacy acknowledgment is required.',
  })
  consent!: true;
}

import { IsInt, IsString, Length, Matches, Max, Min } from 'class-validator';

export class ServiceImageDto {
  @IsString()
  @Length(1, 2048)
  @Matches(
    /^\/images\/services\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|avif)$/i,
    {
      message: 'Image must reference a supported service image.',
    },
  )
  src!: string;

  @IsString()
  @Length(1, 250)
  @Matches(/\S/)
  alt!: string;

  @IsInt()
  @Min(1)
  @Max(10000)
  width!: number;

  @IsInt()
  @Min(1)
  @Max(10000)
  height!: number;
}

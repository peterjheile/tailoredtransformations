import { Type } from 'class-transformer';

import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  NotEquals,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { SERVICE_ICONS, type ServiceIcon } from '../constants/service-icons.js';

import { ServiceStepDto } from './service-step.dto.js';
import { ServiceFormatDto } from './service-format.dto.js';
import { ServiceImageDto } from './service-image.dto.js';
import { ServiceOfferingsDto } from './service-offerings.dto.js';
import { ServiceSeoDto } from './service-seo.dto.js';

export class CreateServiceDto {
  // General information

  @IsString()
  @Length(1, 100)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @NotEquals('not-sure')
  slug!: string;

  @IsString()
  @Length(1, 150)
  @Matches(/\S/)
  title!: string;

  @IsString()
  @Length(1, 60)
  @Matches(/\S/)
  shortTitle!: string;

  @IsString()
  @Length(1, 250)
  @Matches(/\S/)
  tagline!: string;

  @IsString()
  @Length(1, 500)
  @Matches(/\S/)
  audience!: string;

  @IsIn(SERVICE_ICONS)
  icon!: ServiceIcon;

  // Display and publication

  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  @Max(10000)
  order?: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isPublished?: boolean;

  // Overview

  @IsString()
  @Length(1, 2000)
  @Matches(/\S/)
  summary!: string;

  @IsString()
  @Length(1, 500)
  @Matches(/\S/)
  fit!: string;

  // Image

  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsObject()
  @ValidateNested()
  @Type(() => ServiceImageDto)
  image?: ServiceImageDto | null;

  // Problems and needs

  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  @Length(1, 500, { each: true })
  @Matches(/\S/, { each: true })
  needs!: string[];

  // Approach

  @IsArray()
  @ArrayMaxSize(10)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ServiceStepDto)
  approach!: ServiceStepDto[];

  // Offerings

  @IsObject()
  @ValidateNested()
  @Type(() => ServiceOfferingsDto)
  offerings!: ServiceOfferingsDto;

  // Engagement formats

  @IsArray()
  @ArrayMaxSize(15)
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => ServiceFormatDto)
  formats!: ServiceFormatDto[];

  // Ideal clients

  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Length(1, 150, { each: true })
  @Matches(/\S/, { each: true })
  idealClients!: string[];

  // Outcomes

  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  @Length(1, 500, { each: true })
  @Matches(/\S/, { each: true })
  outcomes!: string[];

  // SEO

  @IsObject()
  @ValidateNested()
  @Type(() => ServiceSeoDto)
  seo!: ServiceSeoDto;
}

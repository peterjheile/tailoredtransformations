import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { CreateInquiryDto } from './dto/create-inquiry.dto.js';
import { InquiryApiKeyGuard } from './guards/inquiry-api-key.guard.js';
import { InquiryRateLimitGuard } from './guards/inquiry-rate-limit.guard.js';
import { InquiriesService } from './inquiries.service.js';

@Controller('inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Post()
  @AllowAnonymous()
  @UseGuards(InquiryApiKeyGuard, InquiryRateLimitGuard)
  create(@Body() dto: CreateInquiryDto): Promise<{ id: string }> {
    return this.inquiriesService.create(dto);
  }
}

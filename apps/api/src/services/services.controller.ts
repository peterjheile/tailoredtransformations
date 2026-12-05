import { Controller, Get, Param } from '@nestjs/common';

import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

import { ServicesService } from './services.service.js';

@AllowAnonymous()
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  findAll() {
    return this.servicesService.findAllPublished();
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.servicesService.findPublishedBySlug(slug);
  }
}

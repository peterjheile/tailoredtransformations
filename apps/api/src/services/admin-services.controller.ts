import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UploadedFile,
} from '@nestjs/common';

import type {} from 'multer';

import { RequireAdmin } from '../auth/decorators/require-admin.decorator.js';
import { ImageUpload } from '../common/decorators/image-upload.decorator.js';

import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { ReorderServicesDto } from './dto/reorder-services.dto.js';
import { ServicesService } from './services.service.js';

@Controller('admin/services')
@RequireAdmin()
export class AdminServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  findAll() {
    return this.servicesService.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.servicesService.findById(id);
  }

  @Post()
  @ImageUpload()
  create(
    @Body() dto: CreateServiceDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.servicesService.create(dto, image?.buffer);
  }

  @Patch('reorder')
  reorder(@Body() dto: ReorderServicesDto) {
    return this.servicesService.reorder(dto.ids);
  }

  @Patch(':id')
  @ImageUpload()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateServiceDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    return this.servicesService.update(id, dto, image?.buffer);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.servicesService.remove(id);
  }
}

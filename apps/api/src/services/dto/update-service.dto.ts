import { OmitType, PartialType } from '@nestjs/mapped-types';

import { CreateServiceDto } from './create-service.dto.js';

export class UpdateServiceDto extends PartialType(
  OmitType(CreateServiceDto, ['slug'] as const),
  {
    skipNullProperties: false,
  },
) {}

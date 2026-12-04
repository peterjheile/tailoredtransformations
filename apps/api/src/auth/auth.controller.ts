import { Controller, Get } from '@nestjs/common';
import { Roles } from '@thallesp/nestjs-better-auth';

@Controller('access')
export class AuthController {
  @Get('authenticated')
  authenticated() {
    return {
      message: 'You are authenticated',
    };
  }

  @Roles(['admin'])
  @Get('admin')
  admin() {
    return {
      message: 'You are an administrator',
    };
  }
}

import { Body, Controller, Get, Headers, Param, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

// Admin only: every route needs a center-cms token for Savana.
@UseGuards(JwtAuthGuard)
@Controller('admin/users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  findAll(@Headers('authorization') authorization: string) {
    return this.service.findAll(authorization);
  }

  @Get(':id')
  findOne(@Headers('authorization') authorization: string, @Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(authorization, id);
  }

  @Patch(':id')
  update(@Headers('authorization') authorization: string, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return this.service.update(authorization, id, dto);
  }
}

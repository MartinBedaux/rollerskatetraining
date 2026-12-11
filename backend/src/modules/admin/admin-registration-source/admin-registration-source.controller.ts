import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminRegistrationSourceService } from './admin-registration-source.service.js';
import { CreateRegistrationSourceDto } from './dto/create-registration-source.dto.js';
import { UpdateRegistrationSourceDto } from './dto/update-registration-source.dto.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { RoleGuard } from '#app/guards/role.guard.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { ReorderRegistrationSourcesDto } from './dto/reorder-registration-sources.dto.js';

@Controller('admin/registration-sources')
@UseGuards(AuthGuard, RoleGuard)
@Roles(Role.ADMIN)
export class AdminRegistrationSourceController {
  constructor(
    private readonly adminRegistrationSourceService: AdminRegistrationSourceService,
  ) {}

  @Get()
  getRegistrationSources() {
    return this.adminRegistrationSourceService.getRegistrationSources();
  }

  @Get(':id')
  getRegistrationSource(@Param('id', ParseIntPipe) id: number) {
    return this.adminRegistrationSourceService.getRegistrationSource(id);
  }

  @Post()
  createRegistrationSource(@Body() createDto: CreateRegistrationSourceDto) {
    return this.adminRegistrationSourceService.createRegistrationSource(
      createDto,
    );
  }

  @Patch('order')
  reorderRegistrationSources(
    @Body() reorderDto: ReorderRegistrationSourcesDto,
  ): Promise<ActionResponse> {
    return this.adminRegistrationSourceService.reorderRegistrationSources(
      reorderDto.ids,
    );
  }

  @Patch(':id/active')
  setRegistrationSourceActive(
    @Param('id', ParseIntPipe) id: number,
    @Body('isActive') isActive: boolean,
  ) {
    return this.adminRegistrationSourceService.setRegistrationSourceActive(
      id,
      isActive,
    );
  }

  @Patch(':id')
  updateRegistrationSource(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateRegistrationSourceDto,
  ) {
    return this.adminRegistrationSourceService.updateRegistrationSource(
      id,
      updateDto,
    );
  }
}

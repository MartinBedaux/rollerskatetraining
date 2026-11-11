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
import { LocationService } from './location.service.js';
import { CreateLocationDto } from '#app/modules/location/dto/create-location.dto.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { LocationResponseDto } from './dto/location-response.dto.js';
import { RoleGuard } from '#app/guards/role/role.guard.js';
import { Role } from '#app/enums/role.enum.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { UpdateLocationDto } from './dto/update-location.dto.js';

@Controller('location')
@UseGuards(AuthGuard)
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  async createLocation(
    @Body() createLocationDto: CreateLocationDto,
  ): Promise<LocationResponseDto> {
    return this.locationService.createLocation(createLocationDto);
  }

  @Get()
  async getLocations(): Promise<LocationResponseDto[]> {
    return await this.locationService.getLocations();
  }

  @Get(':id')
  async getLocation(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<LocationResponseDto> {
    return await this.locationService.getLocation(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  async updateLocation(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLocationDto: UpdateLocationDto,
  ): Promise<LocationResponseDto> {
    return await this.locationService.updateLocation(id, updateLocationDto);
  }
}

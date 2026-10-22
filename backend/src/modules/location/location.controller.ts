import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LocationService } from './location.service.js';
import { CreateLocationDto } from '#app/modules/location/dto/create-location.dto.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { LocationResponseDto } from './dto/location-response.dto.js';

@Controller('location')
@UseGuards(AuthGuard)
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  async createLocation(@Body('location') createLocationDto: CreateLocationDto) {
    return this.locationService.createLocation(createLocationDto);
  }

  @Get()
  async getLocations(): Promise<LocationResponseDto[]> {
    return await this.locationService.getLocations();
  }

  // @Get(':id')
  // async getLocationById(@Body('id') id: string) {
  //   return this.locationService.getLocationById(id);
  // }
}

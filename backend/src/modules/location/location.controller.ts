import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { LocationService } from './location.service.js';
import { CreateLocationDto } from '#app/modules/location/dto/create-location.dto.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';

@Controller('location')
@UseGuards(AuthGuard)
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  async createLocation(@Body('location') createLocationDto: CreateLocationDto) {
    return this.locationService.createLocation(createLocationDto);
  }
}

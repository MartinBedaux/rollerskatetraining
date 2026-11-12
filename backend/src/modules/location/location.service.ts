import { Injectable, NotFoundException } from '@nestjs/common';
import { LocationEntity } from './entities/location.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLocationDto } from '#app/modules/location/dto/create-location.dto.js';
import { UpdateLocationDto } from './dto/update-location.dto.js';
import { LocationResponseDto } from './dto/location-response.dto.js';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(LocationEntity)
    private readonly locationRepository: Repository<LocationEntity>,
  ) {}

  async createLocation(
    createLocationDto: CreateLocationDto,
  ): Promise<LocationResponseDto> {
    return await this.locationRepository.save(createLocationDto);
  }

  private async findLocationEntity(id: number): Promise<LocationEntity> {
    const location = await this.locationRepository.findOne({
      where: { id },
    });

    if (!location) {
      throw new NotFoundException(`Location with id ${id} not found`);
    }

    return location;
  }

  async getLocations(): Promise<LocationResponseDto[]> {
    return await this.locationRepository.find();
  }

  async getLocation(id: number): Promise<LocationResponseDto> {
    return this.findLocationEntity(id);
  }

  async updateLocation(
    id: number,
    updateLocationDto: UpdateLocationDto,
  ): Promise<LocationResponseDto> {
    const location = await this.findLocationEntity(id);

    Object.assign(location, updateLocationDto);

    return this.locationRepository.save(location);
  }
}

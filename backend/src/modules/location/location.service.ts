import { Injectable } from '@nestjs/common';
import { LocationEntity } from './location.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLocationDto } from '#app/modules/location/dto/create-location.dto.js';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(LocationEntity)
    private readonly locationRepository: Repository<LocationEntity>,
  ) {}

  async createLocation(
    createLocationDto: CreateLocationDto,
  ): Promise<LocationEntity> {
    return await this.locationRepository.save(createLocationDto);
  }

  async getLocations(): Promise<LocationEntity[]> {
    return await this.locationRepository.find();
  }
}

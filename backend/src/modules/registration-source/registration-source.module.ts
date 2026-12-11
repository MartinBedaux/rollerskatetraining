import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistrationSourceEntity } from './entities/registration-source.entity.js';
import { RegistrationSourceTranslationEntity } from './entities/registration-source-translation.entity.js';
import { RegistrationSourceController } from './registration-source.controller.js';
import { RegistrationSourceService } from './registration-source.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RegistrationSourceEntity,
      RegistrationSourceTranslationEntity,
    ]),
  ],
  controllers: [RegistrationSourceController],
  providers: [RegistrationSourceService],
  exports: [TypeOrmModule],
})
export class RegistrationSourceModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminRegistrationSourceController } from './admin-registration-source.controller.js';
import { AdminRegistrationSourceService } from './admin-registration-source.service.js';
import { RegistrationSourceEntity } from '#app/modules/registration-source/entities/registration-source.entity.js';
import { RegistrationSourceTranslationEntity } from '#app/modules/registration-source/entities/registration-source-translation.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RegistrationSourceEntity,
      RegistrationSourceTranslationEntity,
    ]),
  ],
  controllers: [AdminRegistrationSourceController],
  providers: [AdminRegistrationSourceService],
  exports: [AdminRegistrationSourceService],
})
export class AdminRegistrationSourceModule {}

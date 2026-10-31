import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
} from 'class-validator';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { Type } from 'class-transformer';
import { IsTranslations } from '#app/common/validators/translations.validator.js';

export class CreateLessonDto {
  @IsNotEmpty()
  @IsDateString()
  readonly startDateTime!: Date;

  @IsNotEmpty()
  @IsDateString()
  readonly endDateTime!: Date;

  @IsInt()
  @Min(1)
  readonly locationId!: number;

  @IsNotEmpty()
  @IsEnum(LessonLevel)
  readonly level!: LessonLevel;

  @IsTranslations({
    fields: {
      title: {
        type: 'string',
        required: false,
        maxLength: 255,
      },
      description: {
        type: 'string',
        required: false,
      },
    },
  })
  translations!: Record<
    string,
    {
      title: string;
      description: string;
    }
  >;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly capacity?: number | null;
}

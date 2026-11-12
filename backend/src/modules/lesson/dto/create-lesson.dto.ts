import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  Matches,
  IsBoolean,
  ValidateIf,
} from 'class-validator';
import { LessonLevel } from '#app/modules/lesson/enums/lesson-level.enum.js';
import { Type } from 'class-transformer';
import { IsTranslations } from '#app/common/validators/translations.validator.js';

export class CreateLessonDto {
  @IsNotEmpty()
  @Matches(/^(\d{4}-\d{2}-\d{2})$/)
  readonly startDate!: string;

  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  readonly startTime!: string;

  @IsNotEmpty()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  readonly endTime!: string;

  @IsBoolean()
  readonly repeatWeekly!: boolean;

  @ValidateIf((dto: CreateLessonDto) => dto.repeatWeekly)
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  readonly repeatUntil?: string;

  @Type(() => Number)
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

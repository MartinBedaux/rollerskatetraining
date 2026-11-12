import { IsEnum, IsInt, Min, IsOptional, Matches } from 'class-validator';
import { LessonLevel } from '#app/modules/lesson/enums/lesson-level.enum.js';
import { Type } from 'class-transformer';
import { IsTranslations } from '#app/common/validators/translations.validator.js';

export class UpdateLessonDto {
  @Matches(/^(\d{4}-\d{2}-\d{2})$/)
  readonly startDate!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  readonly startTime!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  readonly endTime!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly locationId!: number;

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

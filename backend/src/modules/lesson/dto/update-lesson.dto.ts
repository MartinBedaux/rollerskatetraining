import {
  IsDateString,
  IsEnum,
  IsInt,
  Min,
  IsString,
  // ValidateIf,
  IsOptional,
} from 'class-validator';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { Type } from 'class-transformer';

export class UpdateLessonDto {
  @IsDateString()
  readonly startDateTime!: Date;

  @IsDateString()
  readonly endDateTime!: Date;

  @IsInt()
  @Min(1)
  readonly locationId!: number;

  @IsEnum(LessonLevel)
  readonly level!: LessonLevel;

  @IsString()
  readonly title!: string;

  @IsString()
  readonly description!: string;

  // @ValidateIf((_object, value) => value !== null)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly capacity?: number | null;
}

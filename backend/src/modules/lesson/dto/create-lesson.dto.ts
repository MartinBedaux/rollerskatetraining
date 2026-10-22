import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsString,
} from 'class-validator';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { Type } from 'class-transformer';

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

  @IsString()
  readonly title!: string;

  @IsString()
  readonly description!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly capacity?: number | null;
}

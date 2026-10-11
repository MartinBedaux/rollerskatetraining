import { IsDateString, IsNumber, IsEnum, IsNotEmpty } from 'class-validator';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';

export class CreateLessonDto {
  @IsNotEmpty()
  @IsDateString()
  readonly startDateTime!: Date;

  @IsNotEmpty()
  @IsDateString()
  readonly endDateTime!: Date;

  @IsNumber()
  readonly locationId!: number;

  @IsNotEmpty()
  @IsEnum(LessonLevel)
  readonly level!: LessonLevel;

  readonly title!: string;

  readonly description!: string;
}

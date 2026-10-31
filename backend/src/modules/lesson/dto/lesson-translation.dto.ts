import { IsString, MaxLength } from 'class-validator';

export class LessonTranslationDto {
  @IsString()
  @MaxLength(255)
  title!: string;

  @IsString()
  description!: string;
}

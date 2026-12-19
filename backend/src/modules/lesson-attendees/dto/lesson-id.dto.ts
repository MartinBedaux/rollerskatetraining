import { IsInt, Min } from 'class-validator';

export class LessonIdDto {
  @IsInt()
  @Min(1)
  lessonId!: number;
}

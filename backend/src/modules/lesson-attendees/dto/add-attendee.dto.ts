import { IsNotEmpty } from 'class-validator';

export class AddAttendeeDto {
  @IsNotEmpty()
  userId!: number;

  @IsNotEmpty()
  lessonId!: number;
}

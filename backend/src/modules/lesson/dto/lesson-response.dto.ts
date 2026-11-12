import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { LocationResponseDto } from '#app/modules/location/dto/location-response.dto.js';
import { LessonStatus } from '../enums/lesson-status.enum.js';

export class LessonResponseDto {
  id!: number;
  startDateTime!: Date;
  endDateTime!: Date;
  level!: LessonLevel;
  status!: LessonStatus;
  title!: string;
  description!: string;
  location!: LocationResponseDto;
  attendeeCount!: number;
  attendeeIds!: number[];
  waitingListIds!: number[];
  capacity?: number | null;
}

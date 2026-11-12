import type { LessonLevel } from '#app/modules/lesson/enums/lesson-level.enum.js';
import type { LocationResponseDto } from '#app/modules/location/dto/location-response.dto.js';
import type { LessonStatus } from '../enums/lesson-status.enum.js';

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

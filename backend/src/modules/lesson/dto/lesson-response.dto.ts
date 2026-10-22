import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { LocationResponseDto } from '#app/modules/location/dto/location-response.dto.js';

export class LessonResponseDto {
  id!: number;
  startDateTime!: Date;
  endDateTime!: Date;
  level!: LessonLevel;
  title!: string;
  description!: string;
  location!: LocationResponseDto;
  attendeeCount!: number;
  attendeeIds!: number[];
  waitingListIds!: number[];
  capacity?: number | null;
}

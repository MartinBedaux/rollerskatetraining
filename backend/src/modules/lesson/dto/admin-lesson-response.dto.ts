import { UserResponseDto } from '#app/modules/user/dto/user-response.dto.js';
import { LessonResponseDto } from './lesson-response.dto.js';
import { LessonTranslationResponseDto } from './lesson-translation-response.dto.js';

export class AdminLessonResponseDto extends LessonResponseDto {
  attendees!: UserResponseDto[];
  waitingList!: UserResponseDto[];
  translations!: Record<string, LessonTranslationResponseDto>;
}

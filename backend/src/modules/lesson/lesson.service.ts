import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessonEntity } from './entities/lesson.entity.js';
import { EntityManager, In, Repository } from 'typeorm';
import { CreateLessonDto } from '#app/modules/lesson/dto/create-lesson.dto.js';
import { LessonLevel } from '#app/modules/lesson/enums/lesson-level.enum.js';
import { LessonResponseDto } from './dto/lesson-response.dto.js';
import { LessonAttendeesEntity } from '#app/modules/lesson-attendees/entities/lesson-attendees.entity.js';
import { WaitingListEntity } from '#app/modules/lesson-attendees/entities/waiting-list.entity.js';
import { LessonRaw } from './types/lesson-raw.type.js';
import { AdminLessonResponseDto } from './dto/admin-lesson-response.dto.js';
import { UserService } from '../user/user.service.js';
import { UpdateLessonDto } from './dto/update-lesson.dto.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { LessonTranslationEntity } from './entities/lesson-translation.entity.js';
import { DEFAULT_LOCALE } from '#app/config/i18n.config.js';
import { ConfigService } from '@nestjs/config';
import { expandLessonDatetimes } from './helpers/expand-lesson-dates.js';
import { LessonStatus } from './enums/lesson-status.enum.js';

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(LessonEntity)
    private readonly lessonRepository: Repository<LessonEntity>,
    private readonly config: ConfigService,
    private readonly userService: UserService,
  ) {}

  async createLesson(
    dto: CreateLessonDto,
  ): Promise<LessonEntity | LessonEntity[]> {
    const timezone = this.config.getOrThrow<string>('LESSON_TIMEZONE');
    const datetimes = expandLessonDatetimes(
      {
        startDate: dto.startDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        repeatWeekly: dto.repeatWeekly,
        repeatUntil: dto.repeatUntil,
      },
      timezone,
    );

    if (datetimes.length === 0) {
      throw new BadRequestException('No lesson dates provided');
    }

    const entities = datetimes.map(({ startDateTime, endDateTime }) =>
      this.lessonRepository.create({
        startDateTime,
        endDateTime,
        locationId: dto.locationId,
        level: dto.level,
        capacity: dto.capacity ?? null,
        translations: Object.entries(dto.translations).map(
          ([locale, translation]) => ({
            locale,
            title: translation.title,
            description: translation.description,
          }),
        ),
      }),
    );

    return this.lessonRepository.save(entities);
  }

  async updateLesson(
    id: number,
    lesson: UpdateLessonDto,
  ): Promise<ActionResponse> {
    return this.lessonRepository.manager.transaction(async (manager) => {
      const timezone = this.config.getOrThrow<string>('LESSON_TIMEZONE');
      const datetimes = expandLessonDatetimes(
        {
          startDate: lesson.startDate,
          startTime: lesson.startTime,
          endTime: lesson.endTime,
          repeatWeekly: false,
          repeatUntil: undefined,
        },
        timezone,
      );

      const { startDateTime, endDateTime } = datetimes[0];
      const lessonRepository = manager.getRepository(LessonEntity);
      const translationsRepository = manager.getRepository(
        LessonTranslationEntity,
      );

      const existingLesson = await lessonRepository.findOne({
        where: { id },
        relations: { translations: true },
      });

      if (!existingLesson) {
        throw new NotFoundException({
          code: 'LESSON_NOT_FOUND',
          message: 'Lesson not found.',
        });
      }

      const { translations, locationId, level, capacity } = lesson;

      await lessonRepository.update(id, {
        startDateTime,
        endDateTime,
        locationId,
        level,
        capacity,
      });

      for (const [locale, translation] of Object.entries(translations)) {
        await translationsRepository.upsert(
          {
            lessonId: id,
            locale,
            title: translation.title,
            description: translation.description,
          },
          ['lessonId', 'locale'],
        );
      }

      return { success: true };
    });
  }

  async cancelLesson(id: number): Promise<ActionResponse> {
    const lesson = await this.lessonRepository.findOne({
      where: { id },
    });

    if (!lesson) {
      throw new NotFoundException({
        code: 'LESSON_NOT_FOUND',
        message: 'Lesson not found.',
      });
    }

    if (lesson.status === LessonStatus.CANCELLED) {
      return { success: true };
    }

    await this.lessonRepository.update(id, {
      status: LessonStatus.CANCELLED,
    });

    return { success: true };
  }

  async getLessons(
    level: LessonLevel = LessonLevel.ALL,
    locale: string = DEFAULT_LOCALE,
  ): Promise<LessonResponseDto[]> {
    return this.findLessons(level, false, locale);
  }

  async getPastLessons(
    level: LessonLevel = LessonLevel.ALL,
    locale: string = DEFAULT_LOCALE,
  ): Promise<LessonResponseDto[]> {
    return this.findLessons(level, true, locale);
  }

  async getAdminLessons(): Promise<AdminLessonResponseDto[]> {
    const lessons = await this.getLessons(LessonLevel.ALL);
    return this.addDataToAdminLessons(lessons);
  }

  async getAdminLesson(id: number): Promise<AdminLessonResponseDto> {
    const lesson = await this.getLessonInternal(id, this.lessonRepository);
    return this.addDataToLesson(lesson);
  }

  async getAdminPastLessons(): Promise<AdminLessonResponseDto[]> {
    const lessons = await this.getPastLessons(LessonLevel.ALL);
    return this.addDataToAdminLessons(lessons);
  }

  async getAdminCancelledLessons(): Promise<AdminLessonResponseDto[]> {
    const lessons = await this.findLessons(
      LessonLevel.ALL,
      null,
      DEFAULT_LOCALE,
      LessonStatus.CANCELLED,
    );

    return this.addDataToAdminLessons(lessons);
  }

  async addDataToAdminLessons(
    lessons: LessonResponseDto[],
  ): Promise<AdminLessonResponseDto[]> {
    const lessonIds = lessons.map((lesson) => lesson.id);

    const translationsByLessonId = new Map<
      number,
      Record<string, { title: string; description: string }>
    >();

    if (lessonIds.length > 0) {
      const translationsRepository =
        this.lessonRepository.manager.getRepository(LessonTranslationEntity);

      const translations = await translationsRepository.find({
        where: { lessonId: In(lessonIds) },
      });

      for (const translation of translations) {
        const lessonTranslations =
          translationsByLessonId.get(translation.lessonId) ?? {};

        lessonTranslations[translation.locale] = {
          title: translation.title,
          description: translation.description,
        };

        translationsByLessonId.set(translation.lessonId, lessonTranslations);
      }
    }

    const userIds = [
      ...new Set(
        lessons.flatMap((lesson) => [
          ...lesson.attendeeIds,
          ...lesson.waitingListIds,
        ]),
      ),
    ];

    const users = await this.userService.getUsersByIds(userIds);

    const usersById = new Map(users.map((user) => [user.id, user]));

    return lessons.map((lesson) => ({
      ...lesson,
      translations: translationsByLessonId.get(lesson.id) ?? {},
      attendees: lesson.attendeeIds
        .map((id) => usersById.get(id))
        .filter((user) => user !== undefined),
      waitingList: lesson.waitingListIds
        .map((id) => usersById.get(id))
        .filter((user) => user !== undefined),
    }));
  }

  async addDataToLesson(
    lesson: LessonResponseDto,
  ): Promise<AdminLessonResponseDto> {
    const [adminLesson] = await this.addDataToAdminLessons([lesson]);

    return adminLesson;
  }

  private async findLessons(
    level: LessonLevel,
    past: boolean | null,
    locale: string = DEFAULT_LOCALE,
    status: LessonStatus = LessonStatus.SCHEDULED,
  ): Promise<LessonResponseDto[]> {
    const today = new Date();

    const query = this.getLessonQuery(this.lessonRepository, locale);

    if (past !== null) {
      query.where('lesson.startDateTime ' + (past ? '<' : '>=') + ' :today', {
        today,
      });
    }

    if (level !== LessonLevel.ALL) {
      query.andWhere('lesson.level = :level', { level });
    }

    query.andWhere('lesson.status = :status', { status });

    query.orderBy('lesson.startDateTime', past === false ? 'ASC' : 'DESC');

    const { entities, raw } = await query.getRawAndEntities<LessonRaw>();

    return entities.map((lesson, index) =>
      this.mapLesson(
        lesson,
        Number(raw[index].attendeeCount),
        raw[index].attendeeIds,
        raw[index].waitingListIds,
        raw[index].translatedTitle ?? raw[index].fallbackTitle ?? '',
        raw[index].translatedDescription ??
          raw[index].fallbackDescription ??
          '',
      ),
    );
  }

  async getById(id: number) {
    const lesson = await this.lessonRepository.findOne({ where: { id } });

    if (!lesson) {
      throw new NotFoundException({
        code: 'LESSON_NOT_FOUND',
        message: 'Lesson not found.',
      });
    }

    return lesson;
  }

  async getLesson(
    id: number,
    locale: string = DEFAULT_LOCALE,
  ): Promise<LessonResponseDto> {
    return this.getLessonInternal(id, this.lessonRepository, false, locale);
  }

  /**
   * Gets a lesson while locking its database row to prevent concurrent updates.
   *
   * Must be called from within an existing transaction.
   */
  async getLessonForUpdate(
    id: number,
    manager: EntityManager,
  ): Promise<LessonResponseDto> {
    return this.getLessonInternal(
      id,
      manager.getRepository(LessonEntity),
      true,
    );
  }

  private async getLessonInternal(
    id: number,
    repository: Repository<LessonEntity>,
    lock = false,
    locale: string = DEFAULT_LOCALE,
  ): Promise<LessonResponseDto> {
    const query = this.getLessonQuery(repository, locale);
    query.where('lesson.id = :id', { id });
    if (lock) {
      query.setLock('pessimistic_write');
    }

    const { entities, raw } = await query.getRawAndEntities<LessonRaw>();

    if (!entities.length) {
      throw new NotFoundException({
        code: 'LESSON_NOT_FOUND',
        message: 'Lesson not found.',
      });
    }

    return this.mapLesson(
      entities[0],
      Number(raw[0].attendeeCount),
      raw[0].attendeeIds,
      raw[0].waitingListIds,
      raw[0].translatedTitle ?? raw[0].fallbackTitle ?? '',
      raw[0].translatedDescription ?? raw[0].fallbackDescription ?? '',
    );
  }

  async getLessonStartDateTime(id: number): Promise<Date> {
    const lesson = await this.lessonRepository.findOne({ where: { id } });
    if (!lesson) {
      throw new NotFoundException(`Lesson with id ${id} not found`);
    }
    return lesson.startDateTime;
  }

  async getUpcomingLessons(
    userId: number,
    locale: string = DEFAULT_LOCALE,
  ): Promise<LessonResponseDto[]> {
    const lessons = await this.findLessons(LessonLevel.ALL, false, locale);

    return lessons
      .slice(0, 2)
      .filter((lesson) => !lesson.attendeeIds.includes(userId));
  }

  private getLessonQuery(
    repository: Repository<LessonEntity>,
    locale: string = DEFAULT_LOCALE,
  ) {
    return (
      repository
        .createQueryBuilder('lesson')
        .leftJoinAndSelect('lesson.location', 'location')

        // Translations
        .addSelect(
          (subQuery) =>
            subQuery
              .select('translation.title')
              .from(LessonTranslationEntity, 'translation')
              .where('translation.lesson_id = lesson.id')
              .andWhere('translation.locale = :locale')
              .limit(1),
          'translatedTitle',
        )
        .addSelect(
          (subQuery) =>
            subQuery
              .select('translation.description')
              .from(LessonTranslationEntity, 'translation')
              .where('translation.lesson_id = lesson.id')
              .andWhere('translation.locale = :locale')
              .limit(1),
          'translatedDescription',
        )

        // Default language fallback
        .addSelect(
          (subQuery) =>
            subQuery
              .select('translation.title')
              .from(LessonTranslationEntity, 'translation')
              .where('translation.lesson_id = lesson.id')
              .andWhere('translation.locale = :defaultLocale')
              .limit(1),
          'fallbackTitle',
        )
        .addSelect(
          (subQuery) =>
            subQuery
              .select('translation.description')
              .from(LessonTranslationEntity, 'translation')
              .where('translation.lesson_id = lesson.id')
              .andWhere('translation.locale = :defaultLocale')
              .limit(1),
          'fallbackDescription',
        )

        .setParameters({
          locale,
          defaultLocale: DEFAULT_LOCALE,
        })

        // Attendees count
        .addSelect((subQuery) => {
          return subQuery
            .select('COUNT(attendee.id)')
            .from(LessonAttendeesEntity, 'attendee')
            .where('attendee.lesson_id = lesson.id')
            .andWhere('attendee.cancel_date IS NULL');
        }, 'attendeeCount')

        // Attendees list
        .addSelect((subQuery) => {
          return subQuery
            .select('GROUP_CONCAT(attendee.user_id)')
            .from(LessonAttendeesEntity, 'attendee')
            .where('attendee.lesson_id = lesson.id')
            .andWhere('attendee.cancel_date IS NULL');
        }, 'attendeeIds')

        // Waiting list
        .addSelect((subQuery) => {
          return subQuery
            .select('GROUP_CONCAT(waiting_list.user_id)')
            .from(WaitingListEntity, 'waiting_list')
            .where('waiting_list.lesson_id = lesson.id')
            .andWhere('waiting_list.cancel_date IS NULL');
        }, 'waitingListIds')
    );
  }

  private mapLesson(
    lesson: LessonEntity,
    attendeeCount: number,
    attendeeIds?: string,
    waitingListIds?: string,
    title = '',
    description = '',
  ): LessonResponseDto {
    return {
      id: lesson.id,
      startDateTime: lesson.startDateTime,
      endDateTime: lesson.endDateTime,
      level: lesson.level,
      status: lesson.status,
      title,
      description,
      location: {
        id: lesson.location.id,
        name: lesson.location.name,
        street: lesson.location.street,
        number: lesson.location.number,
        postalCode: lesson.location.postalCode,
        city: lesson.location.city,
        capacity: lesson.location.capacity,
      },
      attendeeCount,
      attendeeIds: attendeeIds ? attendeeIds.split(',').map(Number) : [],
      waitingListIds: waitingListIds
        ? waitingListIds.split(',').map(Number)
        : [],
    };
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessonEntity } from './lesson.entity.js';
import { EntityManager, Repository } from 'typeorm';
import { CreateLessonDto } from '#app/modules/lesson/dto/create-lesson.dto.js';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { LessonResponseDto } from './dto/lesson-response.dto.js';
import { LessonAttendeesEntity } from '#app/modules/lesson-attendees/entities/lesson-attendees.entity.js';
import { WaitingListEntity } from '#app/modules/lesson-attendees/entities/waiting-list.entity.js';
import { LessonRaw } from './types/lesson-raw.type.js';

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(LessonEntity)
    private readonly lessonRepository: Repository<LessonEntity>,
  ) {}

  async createLesson(
    lessons: CreateLessonDto | CreateLessonDto[],
  ): Promise<LessonEntity | LessonEntity[]> {
    const lessonArray = Array.isArray(lessons) ? lessons : [lessons];
    const entities = this.lessonRepository.create(lessonArray);
    const savedLessons = await this.lessonRepository.save(entities);
    return Array.isArray(lessons) ? savedLessons : savedLessons[0];
  }

  async getLessons(
    page: number = 1,
    limit: number = 20,
    level: LessonLevel,
  ): Promise<object> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const skip = (page - 1) * limit;

    const query = this.getLessonQuery(this.lessonRepository);
    query.where('lesson.startDateTime >= :today', { today });

    if (level !== LessonLevel.ALL) {
      query.andWhere('lesson.level = :level', { level });
    }

    query.orderBy('lesson.startDateTime', 'ASC').skip(skip).take(limit);

    const { entities, raw } = await query.getRawAndEntities<LessonRaw>();

    const totalQuery = this.lessonRepository
      .createQueryBuilder('lesson')
      .where('lesson.startDateTime >= :today', { today });

    if (level !== LessonLevel.ALL) {
      totalQuery.andWhere('lesson.level = :level', { level });
    }

    const total = await totalQuery.getCount();

    const lessons = entities.map((lesson, index) =>
      this.mapLesson(
        lesson,
        Number(raw[index].attendeeCount),
        raw[index].attendeeIds,
        raw[index].waitingListIds,
      ),
    );

    return {
      data: lessons,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNextPage: skip + lessons.length < total,
      },
    };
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

  async getLesson(id: number): Promise<LessonResponseDto> {
    return this.getLessonInternal(id, this.lessonRepository);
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
  ): Promise<LessonResponseDto> {
    const query = this.getLessonQuery(repository);
    query.where('lesson.id = :id', { id });
    if (lock) {
      query.setLock('pessimistic_write');
    }

    const { entities, raw } = await query.getRawAndEntities<LessonRaw>();

    if (!entities.length) {
      throw new NotFoundException(`Lesson with id ${id} not found`);
    }

    return this.mapLesson(
      entities[0],
      Number(raw[0].attendeeCount),
      raw[0].attendeeIds,
      raw[0].waitingListIds,
    );
  }

  async getLessonStartDateTime(id: number): Promise<Date> {
    const lesson = await this.lessonRepository.findOne({ where: { id } });
    if (!lesson) {
      throw new NotFoundException(`Lesson with id ${id} not found`);
    }
    return lesson.startDateTime;
  }

  private getLessonQuery(repository: Repository<LessonEntity>) {
    return repository
      .createQueryBuilder('lesson')
      .leftJoinAndSelect('lesson.location', 'location')
      .addSelect((subQuery) => {
        return subQuery
          .select('COUNT(attendee.id)')
          .from(LessonAttendeesEntity, 'attendee')
          .where('attendee.lesson_id = lesson.id')
          .andWhere('attendee.cancel_date IS NULL');
      }, 'attendeeCount')
      .addSelect((subQuery) => {
        return subQuery
          .select('GROUP_CONCAT(attendee.user_id)')
          .from(LessonAttendeesEntity, 'attendee')
          .where('attendee.lesson_id = lesson.id')
          .andWhere('attendee.cancel_date IS NULL');
      }, 'attendeeIds')
      .addSelect((subQuery) => {
        return subQuery
          .select('GROUP_CONCAT(waiting_list.user_id)')
          .from(WaitingListEntity, 'waiting_list')
          .where('waiting_list.lesson_id = lesson.id')
          .andWhere('waiting_list.cancel_date IS NULL');
      }, 'waitingListIds');
  }

  private mapLesson(
    lesson: LessonEntity,
    attendeeCount: number,
    attendeeIds?: string,
    waitingListIds?: string,
  ): LessonResponseDto {
    return {
      id: lesson.id,
      startDateTime: lesson.startDateTime,
      endDateTime: lesson.endDateTime,
      level: lesson.level,
      title: lesson.title,
      description: lesson.description,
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

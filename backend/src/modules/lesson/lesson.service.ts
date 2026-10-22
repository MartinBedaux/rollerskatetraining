import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessonEntity } from './lesson.entity.js';
import { EntityManager, In, Repository } from 'typeorm';
import { CreateLessonDto } from '#app/modules/lesson/dto/create-lesson.dto.js';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { LessonResponseDto } from './dto/lesson-response.dto.js';
import { LessonAttendeesEntity } from '#app/modules/lesson-attendees/entities/lesson-attendees.entity.js';
import { WaitingListEntity } from '#app/modules/lesson-attendees/entities/waiting-list.entity.js';
import { LessonRaw } from './types/lesson-raw.type.js';
import { AdminLessonResponseDto } from './dto/admin-lesson-response.dto.js';
import { UserEntity } from '../user/entities/user.entity.js';
import { UpdateLessonDto } from './dto/update-lesson.dto.js';
import { ActionResponse } from '#app/types/action-response.interface.js';

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(LessonEntity)
    private readonly lessonRepository: Repository<LessonEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async createLesson(
    lessons: CreateLessonDto | CreateLessonDto[],
  ): Promise<LessonEntity | LessonEntity[]> {
    const lessonArray = Array.isArray(lessons) ? lessons : [lessons];
    const entities = this.lessonRepository.create(lessonArray);
    const savedLessons = await this.lessonRepository.save(entities);
    return Array.isArray(lessons) ? savedLessons : savedLessons[0];
  }

  async updateLesson(
    id: number,
    lesson: UpdateLessonDto,
  ): Promise<ActionResponse> {
    await this.getLessonInternal(id, this.lessonRepository);
    await this.lessonRepository.update(id, lesson);
    return { success: true };
  }

  async getLessons(level: LessonLevel): Promise<LessonResponseDto[]> {
    return this.findLessons(level, false);
  }

  async getPastLessons(level: LessonLevel): Promise<LessonResponseDto[]> {
    return this.findLessons(level, true);
  }

  async getAdminLessons(): Promise<LessonResponseDto[]> {
    const lessons = await this.getLessons(LessonLevel.ALL);
    return this.addUsersToLessons(lessons);
  }

  async getAdminPastLessons(): Promise<LessonResponseDto[]> {
    const lessons = await this.getPastLessons(LessonLevel.ALL);
    return this.addUsersToLessons(lessons);
  }

  async addUsersToLessons(
    lessons: LessonResponseDto[],
  ): Promise<AdminLessonResponseDto[]> {
    const userIds = [
      ...new Set(
        lessons.flatMap((lesson) => [
          ...lesson.attendeeIds,
          ...lesson.waitingListIds,
        ]),
      ),
    ];

    if (userIds.length === 0) {
      return lessons.map((lesson) => ({
        ...lesson,
        attendees: [],
        waitingList: [],
      }));
    }

    const users = await this.userRepository.find({
      where: { id: In(userIds) },
      select: {
        id: true,
        firstName: true,
        middleName: true,
        lastName: true,
      },
    });

    const usersById = new Map(users.map((user) => [user.id, user]));

    return lessons.map((lesson) => ({
      ...lesson,
      attendees: lesson.attendeeIds
        .map((id) => usersById.get(id))
        .filter((user) => user !== undefined),
      waitingList: lesson.waitingListIds
        .map((id) => usersById.get(id))
        .filter((user) => user !== undefined),
    }));
  }

  private async findLessons(
    level: LessonLevel,
    past: boolean,
  ): Promise<LessonResponseDto[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const query = this.getLessonQuery(this.lessonRepository);
    query.where('lesson.startDateTime ' + (past ? '<' : '>=') + ' :today', {
      today,
    });

    if (level !== LessonLevel.ALL) {
      query.andWhere('lesson.level = :level', { level });
    }

    query.orderBy('lesson.startDateTime', past ? 'DESC' : 'ASC');

    const { entities, raw } = await query.getRawAndEntities<LessonRaw>();

    return entities.map((lesson, index) =>
      this.mapLesson(
        lesson,
        Number(raw[index].attendeeCount),
        raw[index].attendeeIds,
        raw[index].waitingListIds,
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

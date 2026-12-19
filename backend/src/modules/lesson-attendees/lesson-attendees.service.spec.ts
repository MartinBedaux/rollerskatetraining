import { jest } from '@jest/globals';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import { LessonAttendeesService } from './lesson-attendees.service.js';
import { LessonAttendeesEntity } from '#app/modules/lesson-attendees/entities/lesson-attendees.entity.js';
import { WaitingListEntity } from '#app/modules/lesson-attendees/entities/waiting-list.entity.js';
import type { LessonService } from '../lesson/lesson.service.js';
import type { UserService } from '../user/user.service.js';
import type { CreditsService } from '../credits/credits.service.js';
import type { MailService } from '../mail/mail.service.js';
import { AddToWaitingListResult } from './enums/add-to-waiting-list-result.enum.js';
import { CancelWaitingListResult } from './enums/cancel-waiting-list-result.enum.js';
import { CancelAttendeeResult } from './enums/cancel-attendee-result.enum.js';
import { CreditTransactionType } from '../credits/enums/credit-transaction-type.enum.js';
import { AddAttendeeResult } from './enums/add-attendee-result.enum.js';

describe('LessonAttendeesService', () => {
  let service: LessonAttendeesService;

  const lesson = {
    id: 10,
    startDateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    attendeeCount: 10,
    location: { capacity: 10 },
  };

  const userService = {
    getById: jest.fn<UserService['getById']>(),
  };

  const lessonService = {
    getLesson: jest.fn<LessonService['getLesson']>(),
    getLessonForUpdate: jest.fn<LessonService['getLessonForUpdate']>(),
  };

  const creditsService = {
    consume: jest.fn<CreditsService['consume']>(),
    refund: jest.fn<CreditsService['refund']>(),
  };

  const mailService = {
    sendLessonSpotAvailableMail:
      jest.fn<MailService['sendLessonSpotAvailableMail']>(),
  };

  const waitingListRepository = {
    find: jest.fn<Repository<WaitingListEntity>['find']>(),
    findOne: jest.fn<Repository<WaitingListEntity>['findOne']>(),
    save: jest.fn<Repository<WaitingListEntity>['save']>(),
    update: jest.fn<Repository<WaitingListEntity>['update']>(),
  };

  const lessonAttendeesRepository = {
    findOne: jest.fn<Repository<LessonAttendeesEntity>['findOne']>(),
    update: jest.fn<Repository<LessonAttendeesEntity>['update']>(),
    save: jest.fn<Repository<LessonAttendeesEntity>['save']>(),
  };

  const manager = {
    getRepository:
      jest.fn<
        (
          entity: typeof WaitingListEntity | typeof LessonAttendeesEntity,
        ) => unknown
      >(),
  };

  const dataSource = {
    transaction:
      jest.fn<
        <T>(callback: (manager: EntityManager) => Promise<T>) => Promise<T>
      >(),
  };

  beforeEach(() => {
    jest.resetAllMocks();
    lesson.attendeeCount = 10;

    service = new LessonAttendeesService(
      dataSource as unknown as DataSource,
      lessonAttendeesRepository as unknown as Repository<LessonAttendeesEntity>,
      waitingListRepository as unknown as Repository<WaitingListEntity>,
      lessonService as unknown as LessonService,
      userService as unknown as UserService,
      creditsService as unknown as CreditsService,
      mailService as unknown as MailService,
    );

    creditsService.consume.mockResolvedValue(
      {} as Awaited<ReturnType<CreditsService['consume']>>,
    );

    userService.getById.mockResolvedValue(
      {} as Awaited<ReturnType<UserService['getById']>>,
    );

    lessonService.getLessonForUpdate.mockResolvedValue(
      lesson as Awaited<ReturnType<LessonService['getLessonForUpdate']>>,
    );

    waitingListRepository.find.mockResolvedValue([]);
    waitingListRepository.findOne.mockResolvedValue(null);
    waitingListRepository.save.mockResolvedValue({});
    waitingListRepository.update.mockResolvedValue({ affected: 1 } as never);

    lessonAttendeesRepository.findOne.mockResolvedValue(null);
    lessonAttendeesRepository.update.mockResolvedValue({
      affected: 1,
    } as never);

    manager.getRepository.mockImplementation((entity) => {
      if (entity === LessonAttendeesEntity) {
        return lessonAttendeesRepository;
      }

      return waitingListRepository;
    });

    dataSource.transaction.mockImplementation((callback) =>
      callback(manager as unknown as EntityManager),
    );
  });

  describe('addAttendee', () => {
    it('adds a user to a lesson when capacity and credits are available', async () => {
      // The lesson has 10 spots and currently 9 attendees.
      lesson.attendeeCount = 9;

      const result = await service.addAttendee(10, 20);

      expect(result).toBe(AddAttendeeResult.ADDED);
      expect(creditsService.consume).toHaveBeenCalledWith(20, 10, manager);
      expect(lessonAttendeesRepository.save).toHaveBeenCalledTimes(1);

      const saveCall = lessonAttendeesRepository.save.mock.calls[0];

      expect(saveCall[0]).toMatchObject({
        lessonId: 10,
        userId: 20,
      });
      expect(saveCall[0].addDate).toBeInstanceOf(Date);
    });

    it('returns ALREADY_ATTENDING when the user is already attending and the lesson is full', async () => {
      lesson.attendeeCount = 10;

      lessonAttendeesRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as LessonAttendeesEntity);

      const result = await service.addAttendee(10, 20);

      expect(result).toBe(AddAttendeeResult.ALREADY_ATTENDING);
      expect(creditsService.consume).not.toHaveBeenCalled();
      expect(lessonAttendeesRepository.save).not.toHaveBeenCalled();
      expect(lessonAttendeesRepository.update).not.toHaveBeenCalled();
    });

    it('returns LESSON_FULL when no capacity is available', async () => {
      lesson.attendeeCount = 10;

      const result = await service.addAttendee(10, 20);

      expect(result).toBe(AddAttendeeResult.LESSON_FULL);
      expect(creditsService.consume).not.toHaveBeenCalled();
      expect(lessonAttendeesRepository.save).not.toHaveBeenCalled();
      expect(lessonAttendeesRepository.update).not.toHaveBeenCalled();
    });

    it('returns INSUFFICIENT_CREDITS when the user has no credits', async () => {
      lesson.attendeeCount = 9;
      creditsService.consume.mockResolvedValue(null);

      const result = await service.addAttendee(10, 20);

      expect(result).toBe(AddAttendeeResult.INSUFFICIENT_CREDITS);
      expect(creditsService.consume).toHaveBeenCalledWith(20, 10, manager);
      expect(lessonAttendeesRepository.save).not.toHaveBeenCalled();
      expect(lessonAttendeesRepository.update).not.toHaveBeenCalled();
    });

    it('reactivates an existing cancelled attendance record', async () => {
      lesson.attendeeCount = 9;

      lessonAttendeesRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: new Date(),
      } as LessonAttendeesEntity);

      const result = await service.addAttendee(10, 20);

      expect(result).toBe(AddAttendeeResult.ADDED);
      expect(creditsService.consume).toHaveBeenCalledWith(20, 10, manager);
      expect(lessonAttendeesRepository.update).toHaveBeenCalledWith(
        { id: 1 },
        { cancelDate: null },
      );
      expect(lessonAttendeesRepository.save).not.toHaveBeenCalled();
    });

    it('returns LESSON_STARTED when the lesson has already started', async () => {
      lessonService.getLessonForUpdate.mockResolvedValue({
        ...lesson,
        startDateTime: new Date(Date.now() - 60_000),
      } as Awaited<ReturnType<LessonService['getLessonForUpdate']>>);

      const result = await service.addAttendee(10, 20);

      expect(result).toBe(AddAttendeeResult.LESSON_STARTED);
      expect(lessonAttendeesRepository.findOne).not.toHaveBeenCalled();
      expect(creditsService.consume).not.toHaveBeenCalled();
      expect(lessonAttendeesRepository.save).not.toHaveBeenCalled();
    });

    it('propagates an error when the user does not exist', async () => {
      const error = new Error('User not found');
      userService.getById.mockRejectedValue(error);

      await expect(service.addAttendee(10, 20)).rejects.toThrow(error);

      expect(dataSource.transaction).not.toHaveBeenCalled();
      expect(creditsService.consume).not.toHaveBeenCalled();
    });
  });

  describe('addToWaitingList', () => {
    it('adds a user to the waiting list when the lesson is full', async () => {
      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.ADDED);
      expect(dataSource.transaction).toHaveBeenCalledTimes(1);
      expect(lessonService.getLessonForUpdate).toHaveBeenCalledWith(
        10,
        manager,
      );
      expect(waitingListRepository.save).toHaveBeenCalledWith({
        lessonId: 10,
        userId: 20,
      });
    });

    it('returns ALREADY_ATTENDING when the user is already attending', async () => {
      lessonAttendeesRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as LessonAttendeesEntity);

      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.ALREADY_ATTENDING);
      expect(waitingListRepository.findOne).not.toHaveBeenCalled();
      expect(waitingListRepository.save).not.toHaveBeenCalled();
    });

    it('returns ALREADY_ATTENDING when the user is attending and the lesson has capacity', async () => {
      lesson.attendeeCount = 9;

      lessonAttendeesRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as LessonAttendeesEntity);

      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.ALREADY_ATTENDING);
      expect(waitingListRepository.findOne).not.toHaveBeenCalled();
      expect(waitingListRepository.save).not.toHaveBeenCalled();

      lesson.attendeeCount = 10;
    });

    it('returns SPOT_AVAILABLE when the lesson has capacity', async () => {
      lesson.attendeeCount = 9;

      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.SPOT_AVAILABLE);
      expect(waitingListRepository.save).not.toHaveBeenCalled();

      lesson.attendeeCount = 10;
    });

    it('returns ALREADY_ON_WAITING_LIST for an active record', async () => {
      waitingListRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as WaitingListEntity);

      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.ALREADY_ON_WAITING_LIST);
      expect(waitingListRepository.save).not.toHaveBeenCalled();
      expect(waitingListRepository.update).not.toHaveBeenCalled();
    });

    it('reactivates an existing cancelled record', async () => {
      waitingListRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: new Date(),
      } as WaitingListEntity);

      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.ADDED);
      expect(waitingListRepository.update).toHaveBeenCalledWith(
        { id: 1 },
        { cancelDate: null },
      );
      expect(waitingListRepository.save).not.toHaveBeenCalled();
    });

    it('returns LESSON_STARTED for a lesson that has already started', async () => {
      lessonService.getLessonForUpdate.mockResolvedValue({
        ...lesson,
        startDateTime: new Date(Date.now() - 60_000),
      } as Awaited<ReturnType<LessonService['getLessonForUpdate']>>);

      const result = await service.addToWaitingList(10, 20);

      expect(result).toBe(AddToWaitingListResult.LESSON_STARTED);
      expect(waitingListRepository.findOne).not.toHaveBeenCalled();
      expect(waitingListRepository.save).not.toHaveBeenCalled();
    });

    it('propagates an error when the user does not exist', async () => {
      const error = new Error('User not found');
      userService.getById.mockRejectedValue(error);

      await expect(service.addToWaitingList(10, 20)).rejects.toThrow(error);

      expect(dataSource.transaction).not.toHaveBeenCalled();
      expect(lessonService.getLessonForUpdate).not.toHaveBeenCalled();
      expect(waitingListRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('cancelWaitingList', () => {
    it('returns NOT_ON_WAITING_LIST when no record exists', async () => {
      const result = await service.cancelWaitingList(10, 20);

      expect(result).toBe(CancelWaitingListResult.NOT_ON_WAITING_LIST);
      expect(dataSource.transaction).toHaveBeenCalledTimes(1);
      expect(lessonService.getLessonForUpdate).toHaveBeenCalledWith(
        10,
        manager,
      );
      expect(waitingListRepository.update).not.toHaveBeenCalled();
    });

    it('returns ALREADY_CANCELLED when the record is already cancelled', async () => {
      waitingListRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: new Date(),
      } as WaitingListEntity);

      const result = await service.cancelWaitingList(10, 20);

      expect(result).toBe(CancelWaitingListResult.ALREADY_CANCELLED);
      expect(waitingListRepository.update).not.toHaveBeenCalled();
    });

    it('cancels an active record when no spot is available', async () => {
      waitingListRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as WaitingListEntity);

      const result = await service.cancelWaitingList(10, 20);

      expect(result).toBe(CancelWaitingListResult.CANCELLED);
      expect(waitingListRepository.update).toHaveBeenCalledTimes(1);

      const updateCall = waitingListRepository.update.mock.calls[0];

      expect(updateCall[0]).toEqual({ id: 1 });
      expect(updateCall[1].cancelDate).toBeInstanceOf(Date);

      expect(manager.getRepository).toHaveBeenCalledWith(WaitingListEntity);
    });

    it('returns SPOT_AVAILABLE when cancelling the record frees a waiting-list spot', async () => {
      lesson.attendeeCount = 9;

      waitingListRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as WaitingListEntity);

      const result = await service.cancelWaitingList(10, 20);

      expect(result).toBe(CancelWaitingListResult.SPOT_AVAILABLE);
      expect(waitingListRepository.update).toHaveBeenCalledTimes(1);

      const updateCall = waitingListRepository.update.mock.calls[0];

      expect(updateCall[0]).toEqual({ id: 1 });
      expect(updateCall[1].cancelDate).toBeInstanceOf(Date);
      expect(manager.getRepository).toHaveBeenCalledWith(WaitingListEntity);

      lesson.attendeeCount = 10;
    });

    it('propagates an error when the user does not exist', async () => {
      const error = new Error('User not found');
      userService.getById.mockRejectedValue(error);

      await expect(service.cancelWaitingList(10, 20)).rejects.toThrow(error);

      expect(dataSource.transaction).not.toHaveBeenCalled();
      expect(lessonService.getLessonForUpdate).not.toHaveBeenCalled();
      expect(waitingListRepository.findOne).not.toHaveBeenCalled();
    });
  });

  describe('cancelAttendee', () => {
    const fixedNow = new Date('2026-12-16T12:00:00.000Z');
    const fortyEightHours = 48 * 60 * 60 * 1000;

    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(fixedNow);

      lessonAttendeesRepository.findOne.mockResolvedValue({
        id: 1,
        lessonId: 10,
        userId: 20,
        cancelDate: null,
      } as LessonAttendeesEntity);

      lessonService.getLesson.mockResolvedValue({
        ...lesson,
        location: { capacity: null },
      } as Awaited<ReturnType<LessonService['getLesson']>>);
    });

    it('cancels when the lesson starts more than 48 hours from now', async () => {
      lessonService.getLessonForUpdate.mockResolvedValue({
        ...lesson,
        startDateTime: new Date(fixedNow.getTime() + fortyEightHours + 1000),
      } as Awaited<ReturnType<LessonService['getLessonForUpdate']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLED);
      expect(lessonService.getLessonForUpdate).toHaveBeenCalledWith(
        10,
        manager,
      );
      expect(lessonAttendeesRepository.update).toHaveBeenCalledTimes(1);
      expect(creditsService.refund).toHaveBeenCalledTimes(1);
      const updateCall = lessonAttendeesRepository.update.mock.calls[0];

      expect(updateCall[0]).toEqual({ lessonId: 10, userId: 20 });
      expect(updateCall[1].cancelDate).toBeInstanceOf(Date);

      expect(creditsService.refund).toHaveBeenCalledWith(
        20,
        1,
        CreditTransactionType.LESSON_CANCELLATION_REFUND,
        null,
        10,
        manager,
      );
    });

    it('rejects cancellation when the lesson starts exactly 48 hours from now', async () => {
      lessonService.getLessonForUpdate.mockResolvedValue({
        ...lesson,
        startDateTime: new Date(fixedNow.getTime() + fortyEightHours),
      } as Awaited<ReturnType<LessonService['getLessonForUpdate']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED);
      expect(lessonAttendeesRepository.update).not.toHaveBeenCalled();
      expect(creditsService.refund).not.toHaveBeenCalled();
    });

    it('rejects cancellation when the lesson starts less than 48 hours from now', async () => {
      lessonService.getLessonForUpdate.mockResolvedValue({
        ...lesson,
        startDateTime: new Date(fixedNow.getTime() + 24 * 60 * 60 * 1000),
      } as Awaited<ReturnType<LessonService['getLessonForUpdate']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED);
      expect(lessonAttendeesRepository.update).not.toHaveBeenCalled();
      expect(creditsService.refund).not.toHaveBeenCalled();
    });

    it('does not refund credits when the cancellation deadline has passed', async () => {
      lessonService.getLessonForUpdate.mockResolvedValue({
        ...lesson,
        startDateTime: new Date(fixedNow.getTime() + 12 * 60 * 60 * 1000),
      } as Awaited<ReturnType<LessonService['getLessonForUpdate']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED);
      expect(creditsService.refund).not.toHaveBeenCalled();
    });

    it('propagates an error when the user does not exist', async () => {
      const error = new Error('User not found');
      userService.getById.mockRejectedValue(error);

      await expect(service.cancelAttendee(10, 20)).rejects.toThrow(error);

      expect(dataSource.transaction).not.toHaveBeenCalled();
      expect(lessonService.getLessonForUpdate).not.toHaveBeenCalled();
      expect(creditsService.refund).not.toHaveBeenCalled();
    });

    it('returns ATTENDEE_NOT_FOUND when no attendance record exists', async () => {
      lessonAttendeesRepository.findOne.mockResolvedValue(null);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.ATTENDEE_NOT_FOUND);
      expect(lessonAttendeesRepository.update).not.toHaveBeenCalled();
      expect(creditsService.refund).not.toHaveBeenCalled();
      expect(lessonService.getLesson).not.toHaveBeenCalled();
    });

    it('does not send notifications when the waiting list is empty', async () => {
      lesson.attendeeCount = 9;
      waitingListRepository.find.mockResolvedValue([]);

      lessonService.getLesson.mockResolvedValue({
        ...lesson,
        attendeeCount: 9,
        location: { capacity: 10 },
      } as Awaited<ReturnType<LessonService['getLesson']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLED);
      expect(waitingListRepository.find).toHaveBeenCalledTimes(1);
      expect(mailService.sendLessonSpotAvailableMail).not.toHaveBeenCalled();
    });

    it('does not notify users who are already attending the lesson', async () => {
      lesson.attendeeCount = 9;

      waitingListRepository.find.mockResolvedValue([
        { userId: 30 },
        { userId: 40 },
      ] as WaitingListEntity[]);

      jest.spyOn(service, 'getLessonAttendees').mockResolvedValue([30, 40]);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLED);
      expect(mailService.sendLessonSpotAvailableMail).not.toHaveBeenCalled();
    });

    it('notifies all eligible waiting list users except the cancelling user', async () => {
      lesson.attendeeCount = 9;

      waitingListRepository.find.mockResolvedValue([
        { userId: 20 },
        { userId: 30 },
        { userId: 40 },
      ] as WaitingListEntity[]);

      jest.spyOn(service, 'getLessonAttendees').mockResolvedValue([]);

      userService.getById.mockImplementation((userId) =>
        Promise.resolve({
          id: userId,
          email: `user${userId}@example.com`,
          firstName: `User ${userId}`,
        } as Awaited<ReturnType<UserService['getById']>>),
      );

      lessonService.getLesson.mockResolvedValue({
        ...lesson,
        attendeeCount: 9,
        location: { capacity: 10 },
      } as Awaited<ReturnType<LessonService['getLesson']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLED);
      expect(mailService.sendLessonSpotAvailableMail).toHaveBeenCalledTimes(2);
      expect(mailService.sendLessonSpotAvailableMail).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          email: 'user30@example.com',
          firstName: 'User 30',
        }),
      );
      expect(mailService.sendLessonSpotAvailableMail).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          email: 'user40@example.com',
          firstName: 'User 40',
        }),
      );
    });

    it('continues notifying other waiting list users when an email fails', async () => {
      lesson.attendeeCount = 9;

      waitingListRepository.find.mockResolvedValue([
        { userId: 30 },
        { userId: 40 },
      ] as WaitingListEntity[]);

      jest.spyOn(service, 'getLessonAttendees').mockResolvedValue([]);

      userService.getById.mockImplementation((userId) =>
        Promise.resolve({
          id: userId,
          email: `user${userId}@example.com`,
          firstName: `User ${userId}`,
        } as Awaited<ReturnType<UserService['getById']>>),
      );

      mailService.sendLessonSpotAvailableMail
        .mockRejectedValueOnce(new Error('Mail delivery failed'))
        .mockResolvedValue(undefined);

      lessonService.getLesson.mockResolvedValue({
        ...lesson,
        attendeeCount: 9,
        location: { capacity: 10 },
      } as Awaited<ReturnType<LessonService['getLesson']>>);

      const result = await service.cancelAttendee(10, 20);

      expect(result).toBe(CancelAttendeeResult.CANCELLED);
      expect(mailService.sendLessonSpotAvailableMail).toHaveBeenCalledTimes(2);
      expect(mailService.sendLessonSpotAvailableMail).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          email: 'user40@example.com',
        }),
      );
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });
});

'use client';

import { useMemo, useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import Input from '../../input';
import Fieldset from '../../fieldset';
import Button from '../../button';
import { useFeedback } from '../../feedback/use-feedback';
import { 
  type AdminLessonInput,
  createAdminLesson,
  type CreateAdminLessonInput,
  updateAdminLesson,
  type UpdateAdminLessonInput
} from '../../../lib/api/admin/client/lessons';
import { expandLessonDates } from '../../../lib/lessons/expand-lesson-dates';
import {
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/i18n.config';
import { Location } from '../../../types/location';
import { LessonLevel, type LessonTranslation } from '../../../types/lesson';
import type { AdminLesson } from '../../../types/admin/admin-lesson';
import { useUnsavedChanges } from '../../feedback/use-unsaved-changes';
import { formatInTimeZone } from 'date-fns-tz';
import { LESSON_TIMEZONE } from '../../../lib/config';

type LessonFormProps = {
  locations: Location[];
} & (
  | {
      mode: 'create';
      lesson?: never;
    }
  | {
      mode: 'edit';
      lesson: AdminLesson;
    }
);

function buildInitialTranslations(
  lesson?: AdminLesson,
): Record<Locale, LessonTranslation> {
  return Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [
      locale,
      {
        title: lesson?.translations?.[locale]?.title ?? '',
        description: lesson?.translations?.[locale]?.description ?? '',
      },
    ]),
  ) as Record<Locale, LessonTranslation>;
}

function buildInitialValues(lesson?: AdminLesson) {
  return {
    startDate: lesson
      ? formatInTimeZone(
          lesson.startDateTime,
          LESSON_TIMEZONE,
          'yyyy-MM-dd',
        )
      : '',
    repeatWeekly: false,
    repeatUntil: '',
    startTime: lesson
      ? formatInTimeZone(
          lesson.startDateTime,
          LESSON_TIMEZONE,
          'HH:mm',
        )
      : '',
    endTime: lesson
      ? formatInTimeZone(
          lesson.endDateTime,
          LESSON_TIMEZONE,
          'HH:mm',
        )
      : '',
    level: lesson?.level ?? LessonLevel.BEGINNER,
    locationId: String(lesson?.location.id ?? ''),
    translations: buildInitialTranslations(lesson),
    capacity: lesson?.capacity != null
      ? String(lesson.capacity)
      : '',
  };
}

export default function LessonForm({ locations, mode, lesson }: LessonFormProps) {
  const [initialValues, setInitialValues] = useState(
    () => buildInitialValues(lesson),
  );

  const [startDate, setStartDate] = useState(initialValues.startDate);
  const [repeatWeekly, setRepeatWeekly] = useState(initialValues.repeatWeekly);
  const [repeatUntil, setRepeatUntil] = useState(initialValues.repeatUntil);
  const [startTime, setStartTime] = useState(initialValues.startTime);
  const [endTime, setEndTime] = useState(initialValues.endTime);
  const [level, setLevel] = useState<LessonLevel>(initialValues.level);
  const [locationId, setLocationId] = useState(initialValues.locationId);
  const [translations, setTranslations] = useState(initialValues.translations);
  const [capacity, setCapacity] = useState(initialValues.capacity);
  
  const [loading, setLoading] = useState(false);

  const { showToast, showDialog, runWithLoading } = useFeedback();

  const t = useTranslations('Admin.Lessons.LessonForm');
  const tForm = useTranslations('Common.Form');
  const tLevel = useTranslations('LessonLevel');

  const currentValues = {
    startDate,
    repeatWeekly,
    repeatUntil,
    startTime,
    endTime,
    level,
    locationId,
    translations,
    capacity,
  };

  const hasChanges =
    JSON.stringify(currentValues) !== JSON.stringify(initialValues);

  useUnsavedChanges(hasChanges);

  // Preview only — the backend expands authoritatively.
  const previewDates = useMemo(
    () => expandLessonDates({ startDate, repeatWeekly, repeatUntil }),
    [startDate, repeatWeekly, repeatUntil],
  );

  function handleTranslationChange(
    locale: Locale,
    field: keyof LessonTranslation,
    value: string,
  ) {
    setTranslations((current) => ({
      ...current,
      [locale]: {
        ...current[locale],
        [field]: value,
      },
    }));
  }

  function buildLessonInput(): AdminLessonInput {
    return {
      startDate,
      startTime,
      endTime,
      locationId: Number(locationId),
      level,
      translations,
      capacity: capacity.trim() === '' ? null : Number(capacity),
    };
  }

  function buildCreateLessonInput(): CreateAdminLessonInput {
    return {
      ...buildLessonInput(),
      repeatWeekly,
      repeatUntil: repeatWeekly ? repeatUntil : undefined,
    };
  }

  function buildUpdateLessonInput(): UpdateAdminLessonInput {
    return buildLessonInput();
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (!startDate || !startTime || !endTime || !locationId) {
      showToast({ type: 'error', message: tForm('missingRequiredFields') });
      return;
    }

    if (mode === 'create') {
      if (repeatWeekly && !repeatUntil) {
        showToast({ type: 'error', message: t('noRepeatUntil') });
        return;
      }

      if (repeatWeekly && repeatUntil && repeatUntil < startDate) {
        showToast({ type: 'error', message: t('repeatUntilBeforeStartDate') });
        return;
      }
    }
    

    if (capacity.trim() !== '' && (
      !Number.isInteger(Number(capacity)) ||
      Number(capacity) < 1
    )) {
      showToast({ type: 'error', message: t('capacityMustBePositive') });
      return;
    }

    setLoading(true); 

    try {
      if (mode === 'create') {
        await runWithLoading(() => 
          createAdminLesson(buildCreateLessonInput())
        );
        
        showToast({ type: 'success', message: t('successCreate') });

        setStartDate('');
        setRepeatWeekly(false);
        setRepeatUntil('');
        setStartTime('');
        setEndTime('');
        setLocationId('');
        setLevel(LessonLevel.BEGINNER);
        setTranslations(buildInitialTranslations());
        setCapacity('');

        setInitialValues(buildInitialValues());
      } else {
        await runWithLoading(() => 
          updateAdminLesson(
            lesson.id,
            buildUpdateLessonInput()
          )
        );

        showToast({ type: 'success', message: t('successUpdate') });

        setInitialValues(currentValues);
      }
    } catch (error) {
      const errorMessage = 
        error instanceof Error
          ? error.message 
          : t('errorSave');
        
      showDialog({
        type: 'error',
        title: tForm('error'),
        message: errorMessage 
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{mode === 'create' ? t('addLessons') : t('editLesson')}</h1>
      
      <form onSubmit={handleSubmit}>
        
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6">
          
          <div>
            <Input
              id="startDate"
              label={t('date')}
              type="date"
              value={startDate}
              onChange={setStartDate}
              required
            />
            
            {mode === 'create' && (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={repeatWeekly}
                    onChange={(event) => setRepeatWeekly(event.target.checked)}
                  />
                  {t('repeatWeekly')}
                </label>

                {repeatWeekly && (
                  <>
                    <Input
                      id="repeatUntil"
                      label={t('repeatUntil')}
                      type="date"
                      value={repeatUntil}
                      onChange={setRepeatUntil}
                      required
                    />
                  </>
                )}
              </>
            )}

            <Input
              id="startTime"
              label={t('startTime')}
              type="time"
              value={startTime}
              onChange={setStartTime}
              required
            />

            <Input
              id="endTime"
              label={t('endTime')}
              type="time"
              value={endTime}
              onChange={setEndTime}
              required
            />
          </div>

          <div>
            <Fieldset
              id="level"
              label={t('level')}
              type="radio"
              options={[
                { label: tLevel(LessonLevel.BEGINNER), value: LessonLevel.BEGINNER },
                { label: tLevel(LessonLevel.INTERMEDIATE), value: LessonLevel.INTERMEDIATE },
                { label: tLevel(LessonLevel.ADVANCED), value: LessonLevel.ADVANCED },
              ]}
              value={level}
              onChange={setLevel}
              required
            />

            <Fieldset
              id="location"
              label={t('location') + ' (' + t('capacity') + ')'}
              type="radio"
              options={locations.map((location) => (
                { 
                  label: location.name + ' (' + (location.capacity ?? '-') + ')',
                  value: String(location.id)
                }
              ))}
              value={locationId}
              onChange={setLocationId}
              required
            />

            <Input
              id="capacity"
              label={`${t('capacity')} ${t('capacityOptionalDescription')}`}
              type="number"
              value={capacity}
              onChange={setCapacity}
            />
          </div>

          <div>
            {SUPPORTED_LOCALES.map((locale) => (
              <fieldset key={locale} className="my-4">
                <legend className="font-semibold">
                  {locale.toUpperCase()}
                </legend>

                <Input
                  id={`title-${locale}`}
                  label={tForm('title') + ' ' + tForm('optional')}
                  type="text"
                  value={translations[locale].title}
                  onChange={(value) =>
                    handleTranslationChange(locale, 'title', value)
                  }
                />

                <Input
                  id={`description-${locale}`}
                  label={tForm('description') + ' ' + tForm('optional')}
                  type="text"
                  value={translations[locale].description}
                  onChange={(value) =>
                    handleTranslationChange(locale, 'description', value)
                  }
                />
              </fieldset>
            ))}    
          </div>
        </div>

        {mode === 'create' && startDate && (
          <p>
            {t('lessonsWillBeCreated', { count: previewDates.length })}
            : {previewDates.join(', ')}
          </p>
        )}
        
        <div className="flex flex-row justify-end">
          <Button
            label={loading ? tForm('saving') : tForm('save')}
            type="submit"
            disabled={loading}
          />
        </div>
        
      </form>
    </>
  );
}
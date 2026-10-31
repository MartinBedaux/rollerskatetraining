'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import Input from '@/ui/components/input';
import Fieldset from '@/ui/components/fieldset';
import Button from '@/ui/components/button';
import { useFeedback } from '@/ui/components/feedback/use-feedback';
import { createAdminLesson, updateAdminLesson } from '@/lib/api/admin/client/lessons';
import { buildLessonDateTimes } from '@/lib/lessons/lesson-datetime';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/config';
import { Location } from '@/types/location';
import { LessonLevel, type LessonTranslation } from '@/types/lesson';
import type { AdminLesson } from '@/types/admin/admin-lesson';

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

export default function LessonForm({ locations, mode, lesson }: LessonFormProps) {
  const [dates, setDates] = useState<string[]>( lesson ? [lesson.startDateTime.slice(0, 10)] : [], );
  const [dateToAdd, setDateToAdd] = useState('');
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [repeatUntil, setRepeatUntil] = useState('');
  const [startTime, setStartTime] = useState(lesson?.startDateTime.slice(11, 16) ?? '',);
  const [endTime, setEndTime] = useState(lesson?.endDateTime.slice(11, 16) ?? '',);
  const [level, setLevel] = useState<LessonLevel>( lesson?.level ?? LessonLevel.BEGINNER, );
  const [locationId, setLocationId] = useState( String(lesson?.location.id ?? ''), );
  const [translations, setTranslations] = useState<Record<Locale, LessonTranslation>>(
    () => Object.fromEntries(
      SUPPORTED_LOCALES.map((locale) => [
        locale,
        {
          title: lesson?.translations?.[locale]?.title ?? '',
          description: lesson?.translations?.[locale]?.description ?? '',
        },
      ]),
    ) as Record<Locale, LessonTranslation>,
  );
  const [capacity, setCapacity] = useState(lesson?.capacity != null ? String(lesson.capacity) : '');
  const [loading, setLoading] = useState(false);

  const { showToast, showDialog, runWithLoading } = useFeedback();

  const t = useTranslations('Admin.Lessons.LessonForm');
  const tForm = useTranslations('Common.Form');
  const tLevel = useTranslations('LessonLevel');

  function handleAddDate() {
    if (!dateToAdd) {
      return;
    }

    if (dates.includes(dateToAdd)) {
      return;
    }

    setDates((currentDates) =>
      [...currentDates, dateToAdd].sort(),
    );

    setDateToAdd('');
  }

  function handleRemoveDate(date: string) {
    setDates((currentDates) =>
      currentDates.filter((currentDate) => currentDate !== date),
    );
  }

  function handleGenerateDates() {
    const startDate = dates[0] ?? dateToAdd;

    if (!startDate) {
      showToast({ type: 'error', message: t('noStartDate') });
      return;
    }

    if (!repeatUntil) {
      showToast({ type: 'error', message: t('noRepeatUntil') });
      return;
    }

    if (repeatUntil < startDate) {
      showToast({ type: 'error', message: t('repeatUntilBeforeStartDate') });
      return;
    }

    const firstDate = new Date(`${startDate}T12:00:00`);
    const lastDate = new Date(`${repeatUntil}T12:00:00`);

    if (lastDate < firstDate) {
      return;
    }

    const generatedDates: string[] = [];

    const currentDate = new Date(firstDate);

    while (currentDate <= lastDate) {
      generatedDates.push(
        [
          currentDate.getFullYear(),
          String(currentDate.getMonth() + 1).padStart(2, '0'),
          String(currentDate.getDate()).padStart(2, '0'),
        ].join('-'),
      );

      currentDate.setDate(currentDate.getDate() + 7);
    }

    setDates((currentDates) =>
      [...new Set([...currentDates, ...generatedDates])].sort(),
    );
  }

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

  function buildLesson(date: string) {
    return {
      ...buildLessonDateTimes(date, startTime, endTime),
        locationId: Number(locationId),
        level,
        translations,
        capacity: capacity.trim() === '' ? null : Number(capacity),
    };
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (dates.length === 0) {
      showToast({ type: 'error', message: t('noStartDate') });
      return;
    }

    if (!startTime || !endTime || !locationId) {
      showToast({ type: 'error', message: t('missingRequiredFields') });
      return;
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
        const lessons = dates.map((date) => (buildLesson(date)));

        await runWithLoading(() => createAdminLesson(lessons));

        showToast({ type: 'success', message: t('successCreate') });
      } else {
        const updateLesson = buildLesson(dates[0]);

        await runWithLoading(() => updateAdminLesson(lesson.id, updateLesson));

        showToast({ type: 'success', message: t('successUpdate') });
      }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : t('errorSave');
        showDialog({ type: 'error', title: tForm('error'), message: errorMessage });

    } finally {
      setLoading(false);
    }

  }

  return (
    <>
      <h1>{mode === 'create' ? t('addLessons') : t('editLesson')}</h1>
      
      <form onSubmit={handleSubmit}>
        {mode === 'create' ? (
          <>
            <fieldset>
              <legend>{t('selectedDates')}</legend>

              <Input
                id="dateToAdd"
                label={t('date')}
                type="date"
                value={dateToAdd}
                onChange={setDateToAdd}
              />

              <Button
                label={t('addDate')}
                type="button"
                onClick={handleAddDate}
                disabled={
                  (!dates.length && !dateToAdd)
                  || !repeatUntil
                  || repeatUntil < (dates[0] ?? dateToAdd)
                }
              />

              {dates.length === 0 ? (
                <p>{t('noDatesSelected')}</p>
              ) : (
                <ul>
                  {dates.map((date) => (
                    <li key={date}
                      className="flex items-center justify-between bg-gray-300 border-gray-900 border rounded-md p-1 my-1">
                      <span>{date}</span>

                      <Button
                        label={t('removeDate')}
                        type="button"
                        onClick={() => handleRemoveDate(date)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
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
                />

                <Button
                  label={t('generateDates')}
                  type="button"
                  onClick={handleGenerateDates}
                  disabled={
                    dates.length === 0 ||
                    !repeatUntil ||
                    repeatUntil < dates[0]
                  }
                />
              </>
            )}
          </>
        ) : (
          <Input
            id="date"
            label={t('date')}
            type="date"
            value={dates[0] ?? ''}
            onChange={(date) => setDates(date ? [date] : [])}
            required
          />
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
          label={t('location')}
          type="radio"
          options={locations.map((location) => (
            { label: location.name, value: String(location.id) }
          ))}
          value={locationId}
          onChange={setLocationId}
          required
        />

        {SUPPORTED_LOCALES.map((locale) => (
          <fieldset key={locale} className="my-4">
            <legend className="font-semibold">
              {locale.toUpperCase()}
            </legend>

            <Input
              id={`title-${locale}`}
              label={tForm('title')}
              type="text"
              value={translations[locale].title}
              onChange={(value) =>
                handleTranslationChange(locale, 'title', value)
              }
              required={locale === DEFAULT_LOCALE}
            />

            <Input
              id={`description-${locale}`}
              label={tForm('description')}
              type="text"
              value={translations[locale].description}
              onChange={(value) =>
                handleTranslationChange(locale, 'description', value)
              }
            />
          </fieldset>
        ))}

        <Input
          id="capacity"
          label={`${t('capacity')} ${t('capacityOptionalDescription')}`}
          type="number"
          value={capacity}
          onChange={setCapacity}
        />

        <Button
          label={loading ? tForm('saving') : tForm('save')}
          type="submit"
          disabled={loading}
        />
        
      </form>
    </>
  );
}
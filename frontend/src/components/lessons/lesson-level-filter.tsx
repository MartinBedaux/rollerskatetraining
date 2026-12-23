'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { LessonLevel } from '../../types/lesson';

type LessonLevelFilterProps = {
  lessons: { level: LessonLevel }[];
  children: ReactNode;
};

export default function LessonLevelFilter({
  lessons,
  children,
}: LessonLevelFilterProps) {
  const t = useTranslations('LessonLevel');
  const [selectedLevel, setSelectedLevel] = useState('');

  const availableLevels = [
    LessonLevel.BEGINNER,
    LessonLevel.INTERMEDIATE,
    LessonLevel.ADVANCED,
  ].filter((level) =>
    lessons.some((lesson) => lesson.level === level),
  );

  const options = [
    { label: t('all'), value: '' },
    ...availableLevels.map((level) => ({
      label: t(level),
      value: level,
    })),
  ];

  return (
    <>
      {selectedLevel && (
        <style>
          {`
            [data-selected-level="${selectedLevel}"]
            [data-level]:not([data-level="${selectedLevel}"]) {
              display: none;
            }
          `}
        </style>
      )}

      <div className="sticky top-0 z-20 bg-white py-3">
        <div 
          role="group"
          aria-label={t('filterByLevel')}
          className="flex flex-wrap gap-2"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setSelectedLevel(option.value)}
              aria-pressed={selectedLevel === option.value}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors
                ${
                  selectedLevel === option.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div data-selected-level={selectedLevel}>
        {children}
      </div>
    </>
  );
}
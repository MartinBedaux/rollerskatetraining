'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Lesson, LessonLevel } from '../../types/lesson';

type LessonLevelFilterProps = {
  lessons: Lesson[];
};

export default function LessonLevelFilter({
  lessons,
}: LessonLevelFilterProps) {
  const t = useTranslations('LessonLevel');
  const [selectedLevel, setSelectedLevel] = useState('');

  const availableLevels = [
    LessonLevel.BEGINNER,
    LessonLevel.INTERMEDIATE,
    LessonLevel.ADVANCED,
  ].filter((level) =>
    lessons.some((lesson) => lesson.level === level)
  );

  const options = [
    { label: t('all'), value: '' },
    ...availableLevels.map((level) => ({
      label: t(level),
      value: level,
    })),
  ];

  const handleChange = (level: string) => {
    setSelectedLevel(level);

    document.querySelectorAll<HTMLElement>('[data-level]').forEach((element) => {
      element.hidden = !!level && element.dataset.level !== level;
    });
  };

  return (
    <div className="sticky top-0 z-20 bg-white py-3">
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => handleChange(option.value)}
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
  );
}

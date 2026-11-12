import type { ReactNode } from 'react';

type CardProps = {
  children: ReactNode;
  className?: string;
};

export default function Card({
  children,
  className = '',
}: CardProps) {
  return (
    <article
      className={`bg-white
        shadow-md
        rounded-md
        p-4
        mb-4
        flex flex-col
        justify-between
        h-full
        overflow-hidden
        hover:shadow-lg
        transition-shadow
        duration-200
        ease-in-out
        border-b-gray-700
        border-2
        ${className}
      `}
    >
      {children}
    </article>
  );
}
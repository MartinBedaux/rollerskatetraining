import type { ReactNode, HTMLAttributes } from 'react';

type CardProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
};

export default function Card({
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <article
      {...props}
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
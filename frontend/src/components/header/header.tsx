import LanguageSwitcher from './language-switcher';
import BackButton from './back-button';

type HeaderProps = {
  title: string;
  fallbackHref: string;
};

export default async function Header({
  title,
  fallbackHref,
}: HeaderProps) {
  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center p-2 bg-gray-200 shrink-0">
      <div className="justify-self-start">
        <BackButton fallbackHref={fallbackHref} />
      </div>
      <div className="text-xl font-bold">{title}</div>
      <div className="justify-self-end">
        <LanguageSwitcher />
      </div>
    </header>
  );
}
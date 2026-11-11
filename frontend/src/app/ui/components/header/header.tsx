import LanguageSwitcher from '@/ui/components/header/language-switcher';
import BackButton from '@/ui/components/header/back-button';

type HeaderProps = {
  title: string;
};

export default async function Header({ title }: HeaderProps) {
  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center p-2 bg-gray-200 shrink-0">
      <div className="justify-self-start">
        <BackButton />
      </div>
      <div className="text-xl font-bold">{title}</div>
      <div className="justify-self-end">
        <LanguageSwitcher />
      </div>
    </header>
  );
}
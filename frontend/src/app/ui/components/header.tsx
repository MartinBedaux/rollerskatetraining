// import { getAuthenticatedUser } from '@/lib/auth/auth';
// import Link from 'next/link';
import LanguageSwitcher from '@/ui/components/language-switcher';

export default async function Header() {
  // const user = await getAuthenticatedUser();

  return (
    <header className="flex justify-center items-center p-2 bg-gray-200 *:mx-2">
      {/* <nav>
        <section className="flex lg:hidden">
          <div className="HAMBURGER-ICON space-y-2">
            <span className="block h-0.5 w-8 bg-gray-600"></span>
            <span className="block h-0.5 w-8 bg-gray-600"></span>
            <span className="block h-0.5 w-8 bg-gray-600"></span>
          </div>
        </section>
      </nav> */}
      <div className="text-xl font-bold">RollerSkateTraining</div>
      {/* <div className="w-8 flex flex-col flex-center items-center">
        {user ? (
          <Link href="/logout">Logout</Link>
        ) : (
          <Link href="/login">Login</Link>
        )}
      </div> */}
      <LanguageSwitcher />
    </header>
  );
}
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from '@/lib/auth';

export default async function MainDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();
  
  if (!user) {
    redirect('/login');
  }

  return (
    <div>
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/lessons">Lessons</Link>
          <Link href="/tutorials">Tutorials</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/profile">Profile</Link>
          <Link href="/logout">Logout</Link>
        </nav>
      </aside>

      <main>{children}</main>
    </div>
  );
}
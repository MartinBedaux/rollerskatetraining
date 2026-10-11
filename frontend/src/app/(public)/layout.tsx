import Link from "next/link";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header>
        <nav className="flex gap-4">
          <Link href="/">Home</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/login">Login</Link>
          <Link href="/register">Registrer</Link>
        </nav>
      </header>

      {children}

      <footer>
        
      </footer>
    </>
  );
}
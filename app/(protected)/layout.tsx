import Link from 'next/link';
import { getAuthSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession();
  if (!session?.user) redirect('/login');

  return (
    <div>
      <header className="bg-white border-b">
        <div className="container-app flex justify-between items-center py-3">
          <div className="font-semibold">Seguimiento OC/OS</div>
          <nav className="flex gap-4 text-sm">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/ordenes">Órdenes</Link>
          </nav>
          <form action="/api/auth/signout" method="post">
            <button className="text-sm bg-slate-900 text-white px-3 py-1 rounded">Salir</button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}

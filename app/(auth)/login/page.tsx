'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function LoginPage() {
  const [error, setError] = useState('');

  return (
    <main className="min-h-screen grid place-content-center">
      <form
        className="card w-[360px] space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          const res = await signIn('credentials', {
            email: formData.get('email'),
            password: formData.get('password'),
            callbackUrl: '/dashboard',
            redirect: false
          });
          if (res?.error) setError('Credenciales inválidas');
          else window.location.href = '/dashboard';
        }}
      >
        <h1 className="text-lg font-semibold">Ingresar</h1>
        <input name="email" placeholder="Email" className="w-full border rounded px-3 py-2" />
        <input name="password" type="password" placeholder="Contraseña" className="w-full border rounded px-3 py-2" />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="w-full bg-slate-900 text-white rounded py-2">Entrar</button>
        <p className="text-xs text-slate-500">Demo: admin@seguimiento.pe / Demo12345*</p>
      </form>
    </main>
  );
}

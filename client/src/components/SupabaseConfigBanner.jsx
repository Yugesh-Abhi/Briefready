import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function SupabaseConfigBanner() {
  const { isSupabaseConfigured } = useAuth();
  if (isSupabaseConfigured) return null;

  return (
    <div className="mb-5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-100">Supabase environment variables required</p>
          <p className="text-amber-200/90">
            Configure <code className="rounded bg-black/30 px-1 py-0.5 font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 font-mono">VITE_SUPABASE_ANON_KEY</code> in{' '}
            <code className="rounded bg-black/30 px-1 py-0.5 font-mono">client/.env</code> (or Vercel project settings) to enable live authentication and database storage.
          </p>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { resolveRouteAccess } from '../utils/authValidation.js';

function FullScreenSpinner({ label = 'Checking session...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#060913] px-4">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1120]/90 px-8 py-6 shadow-2xl">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        <p className="text-xs font-medium text-slate-300">{label}</p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, isVerified, loading } = useAuth();
  const location = useLocation();

  const decision = resolveRouteAccess({
    routeType: 'protected',
    user,
    isVerified,
    loading
  });

  if (decision.action === 'loading') {
    return <FullScreenSpinner />;
  }

  if (decision.action === 'redirect') {
    return (
      <Navigate
        to={decision.redirectTo}
        replace
        state={{ from: location.pathname, email: user?.email || '' }}
      />
    );
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { user, isVerified, loading } = useAuth();

  const decision = resolveRouteAccess({
    routeType: 'public-only',
    user,
    isVerified,
    loading
  });

  if (decision.action === 'loading') {
    return <FullScreenSpinner />;
  }

  if (decision.action === 'redirect') {
    return <Navigate to={decision.redirectTo} replace />;
  }

  return children;
}

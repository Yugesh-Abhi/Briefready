const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password) {
  const value = String(password || '');
  if (!value) return 'Password is required.';
  if (value.length < 8) return 'Password must be at least 8 characters long.';
  return null;
}

export function validateSignUp({ email, password, confirmPassword }) {
  const emailErr = validateEmail(email);
  if (emailErr) return emailErr;

  const passwordErr = validatePassword(password);
  if (passwordErr) return passwordErr;

  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export function validateSignIn({ email, password }) {
  const emailErr = validateEmail(email);
  if (emailErr) return emailErr;
  if (!String(password || '')) return 'Password is required.';
  return null;
}

export function validatePasswordReset({ password, confirmPassword }) {
  const passwordErr = validatePassword(password);
  if (passwordErr) return passwordErr;
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export function isEmailVerified(user) {
  return Boolean(user && (user.email_confirmed_at || user.confirmed_at));
}

/**
 * Pure route guard helper so protected and public-only route behaviour
 * can be verified consistently in both React guards and unit tests.
 */
export function resolveRouteAccess({ routeType, user, isVerified, loading }) {
  if (loading) {
    return { allow: false, action: 'loading', redirectTo: null };
  }

  if (routeType === 'protected') {
    if (!user) {
      return { allow: false, action: 'redirect', redirectTo: '/signin' };
    }
    if (!isVerified) {
      return { allow: false, action: 'redirect', redirectTo: '/verify-email' };
    }
    return { allow: true, action: 'render', redirectTo: null };
  }

  if (routeType === 'public-only') {
    if (user && isVerified) {
      return { allow: false, action: 'redirect', redirectTo: '/dashboard' };
    }
    return { allow: true, action: 'render', redirectTo: null };
  }

  return { allow: true, action: 'render', redirectTo: null };
}

export function formatAuthError(error) {
  const message = String(error?.message || error || '').trim();
  const lower = message.toLowerCase();

  if (!message) return 'An unexpected authentication error occurred. Please try again.';
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email address is not verified yet. Please check your inbox or resend the verification email.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a minute before trying again.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired')) {
    return 'This verification or reset link has expired. Please request a new one.';
  }
  if (lower.includes('same password') || lower.includes('different from the old password')) {
    return 'Please choose a new password that differs from your current password.';
  }
  return message;
}

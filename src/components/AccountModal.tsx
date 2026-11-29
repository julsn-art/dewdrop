import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Eye,
  EyeOff,
  Globe,
  LogOut,
  Mail,
  MailCheck,
  RefreshCw,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  SUPPORTED_LANGUAGES,
  type LanguagePreference,
  type SupportedLanguage,
  type TranslationDictionary,
} from '../i18n/translations';
import { getLanguageMeta, interpolate } from '../i18n/i18n';
import {
  mapFirebaseAuthErrorCode,
  validateEmailPasswordSignIn,
  validateEmailPasswordSignUp,
  validatePasswordResetEmail,
  type AuthFieldErrorCode,
} from '../utils/authValidation';

interface AccountModalProps {
  open: boolean;
  user: User | null;
  isSyncing: boolean;
  emailUpdatesOptIn: boolean;
  languagePreference: LanguagePreference;
  detectedSystemLanguage: SupportedLanguage | null;
  isNativeApp?: boolean;
  t: TranslationDictionary;
  onClose: () => void;
  onSignInWithGoogle: () => Promise<void>;
  onSignInWithEmail: (email: string, password: string) => Promise<void>;
  onRegisterWithEmail: (
    email: string,
    password: string,
    displayName: string,
    emailUpdatesOptIn: boolean
  ) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<boolean>;
  onToggleEmailUpdates: (enabled: boolean) => void;
  onSignOut: () => Promise<void>;
  onChangeLanguage: (pref: LanguagePreference) => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

const GoogleMark: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.58-5.17 3.58-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const AccountModal: React.FC<AccountModalProps> = ({
  open,
  user,
  isSyncing,
  emailUpdatesOptIn,
  languagePreference,
  detectedSystemLanguage,
  isNativeApp = false,
  t,
  onClose,
  onSignInWithGoogle,
  onSignInWithEmail,
  onRegisterWithEmail,
  onResetPassword,
  onResendVerification,
  onCheckVerification,
  onToggleEmailUpdates,
  onSignOut,
  onChangeLanguage,
}) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [busyAction, setBusyAction] = useState<'google' | 'email' | 'verify' | null>(null);
  const [authError, setAuthError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'displayName' | 'email' | 'password' | 'confirmPassword', AuthFieldErrorCode>>
  >({});

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Reset transient feedback when opening/closing or switching users
  useEffect(() => {
    if (!open) return;
    setAuthError('');
    setInfoMessage('');
    setFieldErrors({});
  }, [open, user?.uid]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  if (!open) return null;

  const isBusy = busyAction !== null;

  const resolveFieldErrorText = (code?: AuthFieldErrorCode): string => {
    switch (code) {
      case 'invalidEmail':
        return t.authErrInvalidEmail;
      case 'passwordRequired':
        return t.authErrPasswordRequired;
      case 'passwordTooShort':
        return t.authErrPasswordTooShort;
      case 'passwordsMismatch':
        return t.authErrPasswordsMismatch;
      case 'nameTooLong':
        return t.authErrNameTooLong;
      default:
        return '';
    }
  };

  const switchMode = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    setAuthError('');
    setInfoMessage('');
    setFieldErrors({});
  };

  const handleGoogleLogin = async () => {
    setBusyAction('google');
    setAuthError('');
    setInfoMessage('');
    try {
      await onSignInWithGoogle();
    } catch (err: unknown) {
      const key = mapFirebaseAuthErrorCode(err);
      setAuthError(t[key]);
    } finally {
      setBusyAction(null);
    }
  };

  const handleEmailFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setInfoMessage('');

    if (authMode === 'reset') {
      const check = validatePasswordResetEmail(email);
      setFieldErrors(check.errors);
      if (!check.valid) return;
      setBusyAction('email');
      try {
        await onResetPassword(email);
        setInfoMessage(t.resetEmailSent);
      } catch (err: unknown) {
        const key = mapFirebaseAuthErrorCode(err);
        setAuthError(t[key]);
      } finally {
        setBusyAction(null);
      }
      return;
    }

    if (authMode === 'signin') {
      const check = validateEmailPasswordSignIn({ email, password });
      setFieldErrors(check.errors);
      if (!check.valid) return;
      setBusyAction('email');
      try {
        await onSignInWithEmail(email, password);
        setPassword('');
      } catch (err: unknown) {
        const key = mapFirebaseAuthErrorCode(err);
        setAuthError(t[key]);
      } finally {
        setBusyAction(null);
      }
      return;
    }

    // authMode === 'signup'
    const check = validateEmailPasswordSignUp({
      displayName,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(check.errors);
    if (!check.valid) return;
    setBusyAction('email');
    try {
      await onRegisterWithEmail(email, password, displayName, emailUpdatesOptIn);
      setPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const key = mapFirebaseAuthErrorCode(err);
      setAuthError(t[key]);
    } finally {
      setBusyAction(null);
    }
  };

  const handleResendClick = async () => {
    setBusyAction('verify');
    setAuthError('');
    setInfoMessage('');
    try {
      await onResendVerification();
      setInfoMessage(t.verificationSentMsg);
    } catch (err: unknown) {
      const key = mapFirebaseAuthErrorCode(err);
      setAuthError(t[key]);
    } finally {
      setBusyAction(null);
    }
  };

  const handleCheckVerificationClick = async () => {
    setBusyAction('verify');
    setAuthError('');
    setInfoMessage('');
    try {
      const verified = await onCheckVerification();
      if (!verified) {
        setInfoMessage(t.verificationStillPending);
      }
    } catch (err: unknown) {
      const key = mapFirebaseAuthErrorCode(err);
      setAuthError(t[key]);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSignOutClick = async () => {
    setBusyAction('email');
    setAuthError('');
    setInfoMessage('');
    try {
      await onSignOut();
    } finally {
      setBusyAction(null);
    }
  };

  const detectedMeta = detectedSystemLanguage
    ? getLanguageMeta(detectedSystemLanguage)
    : null;

  const initials = (user?.displayName || user?.email || 'D')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-2xl border border-m3-outline-variant p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
        {/* Modal Header */}
        <div>
          <div
            className="w-10 h-1.5 rounded-full bg-m3-outline-variant mx-auto mb-4 sm:hidden"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between gap-3">
            <h2
              id="account-modal-title"
              className="font-display text-lg font-bold text-m3-on-surface"
            >
              {t.accountAndLanguage}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-container"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Section 1: Cloud Account & Auth */}
        <section className="space-y-4 pb-5 border-b border-m3-outline-variant/65">
          <div className="flex items-center gap-2 text-xs font-semibold text-m3-on-surface-variant">
            <Cloud className="w-4 h-4 text-m3-primary" aria-hidden="true" />
            <span>{t.cloudSyncTitle}</span>
          </div>

          {user ? (
            <div className="space-y-3">
              {/* Signed-In Profile Card */}
              <div className="rounded-2xl bg-m3-surface-low border border-m3-outline-variant/70 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {user.photoURL && !avatarFailed ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Account avatar'}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-11 h-11 rounded-full object-cover shrink-0 border border-m3-outline-variant"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-m3-primary text-m3-on-primary flex items-center justify-center text-sm font-bold shrink-0">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-m3-on-surface truncate">
                      {user.displayName || user.email}
                    </div>
                    <div className="text-xs text-m3-on-surface-variant truncate">
                      {user.email}
                    </div>
                    <div className="text-xs font-medium text-m3-primary mt-0.5">
                      {!user.emailVerified
                        ? t.emailNotVerifiedTitle
                        : isSyncing
                          ? t.syncingNow
                          : t.signedInSynced}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleSignOutClick}
                  className="m3-interactive inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-m3-outline-variant text-xs font-semibold text-m3-on-surface hover:bg-m3-surface-container whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.signOut}</span>
                </button>
              </div>

              {/* Email Verification Prompt for Unverified Email/Password Accounts */}
              {!user.emailVerified && (
                <div className="rounded-2xl bg-m3-tertiary-container/75 border border-m3-tertiary/40 p-4 space-y-3 text-m3-on-tertiary-container">
                  <div className="flex items-start gap-2.5">
                    <MailCheck className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <div className="text-xs font-bold">{t.emailNotVerifiedTitle}</div>
                      <p className="text-xs leading-relaxed opacity-90">
                        {interpolate(t.emailNotVerifiedDescription, {
                          email: user.email || '',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={handleCheckVerificationClick}
                      className="m3-interactive inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-m3-primary text-m3-on-primary text-xs font-semibold disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.checkVerificationBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={handleResendClick}
                      className="m3-interactive inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border border-m3-outline-variant bg-white/70 dark:bg-black/30 text-m3-on-surface text-xs font-semibold disabled:opacity-50"
                    >
                      <span>{t.resendVerificationBtn}</span>
                    </button>
                  </div>
                  {infoMessage && (
                    <p role="status" className="text-xs font-medium">
                      {infoMessage}
                    </p>
                  )}
                  {authError && (
                    <p role="alert" className="text-xs font-medium text-m3-error">
                      {authError}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-m3-on-surface-variant leading-relaxed">
                {t.cloudSyncDescription}
              </p>

              {/* Google Sign-In (browser/PWA only — WebView blocks Google OAuth popups) */}
              {!isNativeApp && (
                <>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleGoogleLogin}
                    className="m3-interactive w-full min-h-[48px] px-5 rounded-full bg-m3-surface-low border border-m3-outline hover:bg-m3-surface-container text-m3-on-surface text-sm font-semibold flex items-center justify-center gap-3 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
                  >
                    <GoogleMark />
                    <span>{busyAction === 'google' ? t.signingIn : t.continueWithGoogle}</span>
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 pt-1">
                    <span className="h-px flex-1 bg-m3-outline-variant/75" aria-hidden="true" />
                    <span className="text-xs font-medium text-m3-on-surface-variant">
                      {t.orContinueWithEmail}
                    </span>
                    <span className="h-px flex-1 bg-m3-outline-variant/75" aria-hidden="true" />
                  </div>
                </>
              )}

              {/* Email & Password Form (Sign In / Create Account / Reset Password) */}
              {authMode === 'reset' ? (
                <form onSubmit={handleEmailFormSubmit} noValidate className="space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-m3-on-surface">
                      {t.resetPasswordTitle}
                    </h3>
                    <p className="text-xs text-m3-on-surface-variant leading-relaxed">
                      {t.resetPasswordDescription}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="auth-reset-email"
                      className="block text-xs font-semibold text-m3-on-surface"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="auth-reset-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-m3-surface-low border border-m3-outline-variant text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/60 focus:outline-2 focus:outline-m3-primary"
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="text-xs font-medium text-m3-error">
                        {resolveFieldErrorText(fieldErrors.email)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="m3-interactive flex-1 min-h-[46px] px-4 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110 disabled:opacity-50"
                    >
                      {t.sendResetLink}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="m3-interactive min-h-[46px] px-4 rounded-full border border-m3-outline-variant text-xs font-semibold text-m3-on-surface hover:bg-m3-surface-container"
                    >
                      {t.backToSignIn}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3.5">
                  {/* Sign In / Create Account Mode Switcher */}
                  <div
                    role="tablist"
                    aria-label={t.orContinueWithEmail}
                    className="grid grid-cols-2 p-1 rounded-full bg-m3-surface-container border border-m3-outline-variant/65"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMode === 'signin'}
                      onClick={() => switchMode('signin')}
                      className={`m3-interactive min-h-[40px] rounded-full text-xs font-semibold transition-colors ${
                        authMode === 'signin'
                          ? 'bg-m3-primary text-m3-on-primary shadow-xs'
                          : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                      }`}
                    >
                      {t.tabSignIn}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMode === 'signup'}
                      onClick={() => switchMode('signup')}
                      className={`m3-interactive min-h-[40px] rounded-full text-xs font-semibold transition-colors ${
                        authMode === 'signup'
                          ? 'bg-m3-primary text-m3-on-primary shadow-xs'
                          : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                      }`}
                    >
                      {t.tabCreateAccount}
                    </button>
                  </div>

                  <form onSubmit={handleEmailFormSubmit} noValidate className="space-y-3">
                    {authMode === 'signup' && (
                      <div className="space-y-1">
                        <label
                          htmlFor="auth-display-name"
                          className="block text-xs font-semibold text-m3-on-surface"
                        >
                          {t.displayNameLabel}
                        </label>
                        <input
                          id="auth-display-name"
                          type="text"
                          autoComplete="name"
                          maxLength={100}
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder={t.displayNamePlaceholder}
                          className="w-full min-h-[44px] px-3.5 rounded-2xl bg-m3-surface-low border border-m3-outline-variant text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/60 focus:outline-2 focus:outline-m3-primary"
                        />
                        {fieldErrors.displayName && (
                          <p role="alert" className="text-xs font-medium text-m3-error">
                            {resolveFieldErrorText(fieldErrors.displayName)}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="space-y-1">
                      <label
                        htmlFor="auth-email"
                        className="block text-xs font-semibold text-m3-on-surface"
                      >
                        {t.emailLabel}
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.emailPlaceholder}
                        className="w-full min-h-[44px] px-3.5 rounded-2xl bg-m3-surface-low border border-m3-outline-variant text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/60 focus:outline-2 focus:outline-m3-primary"
                      />
                      {fieldErrors.email && (
                        <p role="alert" className="text-xs font-medium text-m3-error">
                          {resolveFieldErrorText(fieldErrors.email)}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="auth-password"
                          className="block text-xs font-semibold text-m3-on-surface"
                        >
                          {t.passwordLabel}
                        </label>
                        {authMode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
                            className="text-xs font-semibold text-m3-primary hover:underline"
                          >
                            {t.forgotPassword}
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={
                            authMode === 'signup' ? 'new-password' : 'current-password'
                          }
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t.passwordPlaceholder}
                          className="w-full min-h-[44px] pl-3.5 pr-11 rounded-2xl bg-m3-surface-low border border-m3-outline-variant text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/60 focus:outline-2 focus:outline-m3-primary"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? t.hidePassword : t.showPassword}
                          className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:text-m3-on-surface"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p role="alert" className="text-xs font-medium text-m3-error">
                          {resolveFieldErrorText(fieldErrors.password)}
                        </p>
                      )}
                    </div>

                    {authMode === 'signup' && (
                      <>
                        <div className="space-y-1">
                          <label
                            htmlFor="auth-confirm-password"
                            className="block text-xs font-semibold text-m3-on-surface"
                          >
                            {t.confirmPasswordLabel}
                          </label>
                          <input
                            id="auth-confirm-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder={t.confirmPasswordPlaceholder}
                            className="w-full min-h-[44px] px-3.5 rounded-2xl bg-m3-surface-low border border-m3-outline-variant text-sm text-m3-on-surface placeholder:text-m3-on-surface-variant/60 focus:outline-2 focus:outline-m3-primary"
                          />
                          {fieldErrors.confirmPassword && (
                            <p role="alert" className="text-xs font-medium text-m3-error">
                              {resolveFieldErrorText(fieldErrors.confirmPassword)}
                            </p>
                          )}
                        </div>

                        <label
                          htmlFor="auth-signup-updates"
                          className="flex items-start gap-2.5 pt-1 cursor-pointer select-none"
                        >
                          <input
                            id="auth-signup-updates"
                            type="checkbox"
                            checked={emailUpdatesOptIn}
                            onChange={(e) => onToggleEmailUpdates(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded accent-m3-primary shrink-0"
                          />
                          <span className="text-xs text-m3-on-surface-variant leading-snug">
                            {t.emailUpdatesCheckboxLabel}
                          </span>
                        </label>
                      </>
                    )}

                    <button
                      type="submit"
                      disabled={isBusy}
                      className="m3-interactive w-full min-h-[46px] px-5 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
                    >
                      {busyAction === 'email'
                        ? authMode === 'signup'
                          ? t.creatingAccount
                          : t.signingIn
                        : authMode === 'signup'
                          ? t.createAccountBtn
                          : t.signInWithEmailBtn}
                    </button>
                  </form>

                  {isNativeApp && (
                    <p className="text-xs text-m3-on-surface-variant leading-relaxed pt-1">
                      {t.nativeGoogleTip}
                    </p>
                  )}
                </div>
              )}

              {infoMessage && (
                <p
                  role="status"
                  className="text-xs font-medium text-m3-primary bg-m3-primary-container/45 border border-m3-primary/30 rounded-2xl px-3.5 py-2.5 leading-relaxed"
                >
                  {infoMessage}
                </p>
              )}

              {authError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-m3-error bg-m3-error-container/50 border border-m3-error/30 rounded-2xl px-3.5 py-2.5 leading-relaxed"
                >
                  {authError}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Section 2: App Updates & News by Email */}
        <section className="space-y-3 pb-5 border-b border-m3-outline-variant/65">
          <div className="flex items-center gap-2 text-xs font-semibold text-m3-on-surface-variant">
            <Mail className="w-4 h-4 text-m3-primary" aria-hidden="true" />
            <span>{t.emailUpdatesTitle}</span>
          </div>

          <div className="rounded-2xl bg-m3-surface-low border border-m3-outline-variant/70 p-4 flex items-center justify-between gap-4">
            <div className="min-w-0 space-y-0.5">
              <div className="text-sm font-semibold text-m3-on-surface">
                {t.emailUpdatesTitle}
              </div>
              <p className="text-xs text-m3-on-surface-variant leading-relaxed">
                {user?.email
                  ? interpolate(t.emailUpdatesSubtitleSignedIn, { email: user.email })
                  : t.emailUpdatesSubtitleSignedOut}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={emailUpdatesOptIn}
              aria-label={t.emailUpdatesTitle}
              onClick={() => onToggleEmailUpdates(!emailUpdatesOptIn)}
              className={`m3-interactive relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                emailUpdatesOptIn
                  ? 'bg-m3-primary border-m3-primary'
                  : 'bg-m3-surface-container border-m3-outline-variant'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full transition-transform ${
                  emailUpdatesOptIn
                    ? 'translate-x-6 bg-m3-on-primary'
                    : 'translate-x-1 bg-m3-on-surface-variant'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Section 3: App Language */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-m3-on-surface-variant">
            <Globe className="w-4 h-4 text-m3-secondary" aria-hidden="true" />
            <span>{t.languageSettings}</span>
          </div>

          <div className="space-y-1.5" role="radiogroup" aria-label={t.languageSettings}>
            {/* Auto System Language option */}
            <button
              type="button"
              role="radio"
              aria-checked={languagePreference === 'system'}
              onClick={() => onChangeLanguage('system')}
              className={`m3-interactive w-full min-h-[50px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                languagePreference === 'system'
                  ? 'bg-m3-primary-container/60 border-m3-primary/45 text-m3-on-primary-container'
                  : 'bg-m3-surface-low border-m3-outline-variant/65 text-m3-on-surface hover:bg-m3-surface-container'
              }`}
            >
              <div>
                <div className="text-sm font-semibold">{t.systemLanguageAuto}</div>
                <div className="text-xs opacity-80">
                  {detectedMeta
                    ? interpolate(t.systemDetectedLabel, { name: detectedMeta.nativeName })
                    : t.systemNotSupportedLabel}
                </div>
              </div>
              {languagePreference === 'system' && (
                <Check className="w-4 h-4 stroke-[2.5] shrink-0" aria-hidden="true" />
              )}
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const active = languagePreference === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeLanguage(lang.code)}
                    className={`m3-interactive min-h-[44px] px-3.5 rounded-2xl border text-left flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                      active
                        ? 'bg-m3-primary text-m3-on-primary border-m3-primary font-semibold'
                        : 'bg-m3-surface-low border-m3-outline-variant/65 text-m3-on-surface hover:bg-m3-surface-container'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{lang.nativeName}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

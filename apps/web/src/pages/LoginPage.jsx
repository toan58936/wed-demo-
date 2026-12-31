import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { apiRequest } from '../shared/api-client.js';

export function LoginPage({ onLoginSuccess } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const initialState = location.state ?? {};
  const [notice, setNotice] = useState(
    typeof initialState.message === 'string' ? initialState.message : '',
  );
  const [email, setEmail] = useState(
    typeof initialState.email === 'string' ? initialState.email : '',
  );
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    setNotice('');
    setSubmitError('');
    const nextFieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextFieldErrors.email = 'Vui lòng nhập email.';
    }
    if (!password) {
      nextFieldErrors.password = 'Vui lòng nhập mật khẩu.';
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const session = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: trimmedEmail, password },
      });
      onLoginSuccess?.(session);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      if (error.status === 401) {
        setPassword('');
        setSubmitError(error.message || 'Email hoặc mật khẩu không đúng.');
      } else if (error.status === 429) {
        const waitText = error.retryAfterSeconds
          ? ` Vui lòng thử lại sau ${error.retryAfterSeconds} giây.`
          : '';
        setSubmitError(error.message || `Bạn đã thử quá nhiều lần.${waitText}`);
      } else if (error.field === 'email' || error.field === 'password') {
        setFieldErrors({ [error.field]: error.message });
      } else {
        setSubmitError(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main
      style={{
        fontFamily: 'sans-serif',
        maxWidth: 440,
        margin: '4rem auto',
        padding: '0 1rem',
      }}
    >
      <h1>Đăng nhập</h1>
      {notice && (
        <p role="status" style={{ color: '#1b5e20' }}>
          {notice}
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            style={{ display: 'block', width: '100%', padding: '0.5rem' }}
          />
          {fieldErrors.email && (
            <p role="alert" style={{ color: '#b00020', margin: '0.25rem 0' }}>
              {fieldErrors.email}
            </p>
          )}
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="login-password">Mật khẩu</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            style={{ display: 'block', width: '100%', padding: '0.5rem' }}
          />
          {fieldErrors.password && (
            <p role="alert" style={{ color: '#b00020', margin: '0.25rem 0' }}>
              {fieldErrors.password}
            </p>
          )}
        </div>
        {submitError && (
          <p role="alert" style={{ color: '#b00020' }}>
            {submitError}
          </p>
        )}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </main>
  );
}

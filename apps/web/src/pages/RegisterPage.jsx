import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { apiRequest } from '../shared/api-client.js';

function readTokenFromHash() {
  const rawHash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  return new URLSearchParams(rawHash).get('token')?.trim() ?? '';
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [token] = useState(readTokenFromHash);
  const [status, setStatus] = useState(token ? 'verifying' : 'invalid');
  const [email, setEmail] = useState('');
  const [verifyError, setVerifyError] = useState(
    token
      ? ''
      : 'Thiếu mã mời trong liên kết. Vui lòng mở lại liên kết mời hoặc xin liên kết mới.',
  );
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }
    const controller = new AbortController();
    async function verify() {
      try {
        const result = await apiRequest('/auth/invitations/verify', {
          method: 'POST',
          body: { token },
          signal: controller.signal,
        });
        setEmail(result.email);
        setStatus('ready');
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }
        setVerifyError(
          error.message ||
            'Liên kết mời không hợp lệ, đã dùng hoặc đã hết hạn.',
        );
        setStatus('invalid');
      }
    }
    verify();
    return () => controller.abort();
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    setFieldError('');
    setSubmitError('');
    if (password.length < 8 || password.length > 128) {
      setFieldError('Mật khẩu phải dài từ 8 đến 128 ký tự.');
      return;
    }
    setIsSubmitting(true);
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: { token, email, password },
      });
      navigate('/login', {
        replace: true,
        state: {
          message: 'Tạo tài khoản thành công. Vui lòng đăng nhập.',
          email,
        },
      });
    } catch (error) {
      if (error.field === 'password') {
        setFieldError(error.message);
      } else if (error.code === 'INVITATION_INVALID') {
        setVerifyError(error.message);
        setStatus('invalid');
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
      <h1>Đăng ký tài khoản nội bộ</h1>
      {status === 'verifying' && <p>Đang kiểm tra liên kết mời...</p>}
      {status === 'invalid' && (
        <section role="alert">
          <p>{verifyError}</p>
          <p>
            Vui lòng liên hệ người phụ trách để xin liên kết mời khác, hoặc{' '}
            <Link to="/login">quay lại đăng nhập</Link>.
          </p>
        </section>
      )}
      {status === 'ready' && (
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="register-email">Email được mời</label>
            <input
              id="register-email"
              type="email"
              value={email}
              readOnly
              style={{ display: 'block', width: '100%', padding: '0.5rem' }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="register-password">
              Mật khẩu mới (8–128 ký tự)
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isSubmitting}
              style={{ display: 'block', width: '100%', padding: '0.5rem' }}
            />
            {fieldError && (
              <p role="alert" style={{ color: '#b00020', margin: '0.25rem 0' }}>
                {fieldError}
              </p>
            )}
          </div>
          {submitError && (
            <p role="alert" style={{ color: '#b00020' }}>
              {submitError}
            </p>
          )}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
          </button>
        </form>
      )}
    </main>
  );
}

import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { apiRequest } from './shared/api-client.js';

function SessionPending() {
  return (
    <main
      style={{
        fontFamily: 'sans-serif',
        maxWidth: 480,
        margin: '4rem auto',
        padding: '0 1rem',
      }}
    >
      <p>Đang kiểm tra phiên đăng nhập...</p>
    </main>
  );
}

function SessionError({ message, onRetry }) {
  return (
    <main
      style={{
        fontFamily: 'sans-serif',
        maxWidth: 480,
        margin: '4rem auto',
        padding: '0 1rem',
      }}
    >
      <h1>Không thể kiểm tra phiên</h1>
      <p role="alert" style={{ color: '#b00020' }}>
        {message}
      </p>
      <button type="button" onClick={onRetry}>
        Thử lại
      </button>
    </main>
  );
}

function TemporaryDashboard({
  session,
  isMasked,
  isLoggingOut,
  logoutError,
  onLogout,
}) {
  return (
    <main
      style={{
        fontFamily: 'sans-serif',
        maxWidth: 640,
        margin: '3rem auto',
        padding: '0 1rem',
      }}
    >
      <h1>Dashboard tuyển dụng Data/IT</h1>
      {isMasked ? (
        <section role="alert">
          <p style={{ color: '#b00020' }}>
            {logoutError ||
              'Chưa xác nhận được đăng xuất khỏi máy chủ. Dữ liệu đã được ẩn để bảo vệ quyền riêng tư.'}
          </p>
          <button type="button" onClick={onLogout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Đang thử đăng xuất...' : 'Thử đăng xuất lại'}
          </button>
        </section>
      ) : (
        <section>
          <p>
            Đang đăng nhập bằng: <strong>{session.user.email}</strong>
          </p>
          <p>
            Giao diện 3 thẻ tổng quan, bộ lọc và bảng xếp hạng sẽ được nối ở mốc
            M3–M4.
          </p>
          <button type="button" onClick={onLogout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
          </button>
        </section>
      )}
    </main>
  );
}

export function App() {
  const [attempt, setAttempt] = useState(0);
  const [sessionStatus, setSessionStatus] = useState('loading');
  const [sessionError, setSessionError] = useState('');
  const [session, setSession] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMasked, setIsMasked] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadSession() {
      setSessionStatus('loading');
      setSessionError('');
      try {
        const data = await apiRequest('/auth/session', {
          signal: controller.signal,
        });
        setSession(data?.user ? data : null);
        setSessionStatus('ready');
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }
        setSessionError(
          error.message || 'Không kết nối được tới máy chủ. Vui lòng thử lại.',
        );
        setSessionStatus('error');
      }
    }
    loadSession();
    return () => controller.abort();
  }, [attempt]);

  function handleLoginSuccess(nextSession) {
    setSession(nextSession?.user ? nextSession : null);
    setSessionStatus('ready');
    setIsMasked(false);
    setLogoutError('');
  }

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setLogoutError('');
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        csrfToken: session?.csrfToken ?? undefined,
      });
      setSession(null);
      setIsMasked(false);
    } catch (error) {
      if (error.status === 401) {
        setSession(null);
        setIsMasked(false);
        return;
      }
      setIsMasked(true);
      setLogoutError(
        error.message ||
          'Chưa xác nhận được đăng xuất khỏi máy chủ. Dữ liệu đã được ẩn để bảo vệ quyền riêng tư.',
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  function renderSessionAware(element) {
    if (sessionStatus === 'loading') {
      return <SessionPending />;
    }
    if (sessionStatus === 'error') {
      return (
        <SessionError
          message={sessionError}
          onRetry={() => setAttempt((prev) => prev + 1)}
        />
      );
    }
    return element;
  }

  const isAuthenticated = Boolean(session?.user);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/login"
          element={renderSessionAware(
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLoginSuccess={handleLoginSuccess} />
            ),
          )}
        />
        <Route
          path="/dashboard"
          element={renderSessionAware(
            isAuthenticated ? (
              <TemporaryDashboard
                session={session}
                isMasked={isMasked}
                isLoggingOut={isLoggingOut}
                logoutError={logoutError}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/login" replace />
            ),
          )}
        />
        <Route
          path="/"
          element={renderSessionAware(
            <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />,
          )}
        />
        <Route
          path="*"
          element={renderSessionAware(
            <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />,
          )}
        />
      </Routes>
    </BrowserRouter>
  );
}

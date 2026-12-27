import { useEffect, useState } from 'react';
export function App() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    async function checkHealth() {
      setState({ status: 'loading' });
      try {
        const response = await fetch('/api/v1/health', {
          signal: controller.signal,
        });
        const data = await response.json().catch(() => null);
        if (!response.ok || data?.status !== 'ok') {
          setState({
            status: 'error',
            message: `Hệ thống chưa sẵn sàng (HTTP ${response.status}).`,
          });
          return;
        }
        setState({
          status: 'ok',
          apiStatus: data.status,
          databaseStatus: data.database,
        });
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }
        setState({
          status: 'error',
          message: 'Không kết nối được tới API.',
        });
      }
    }
    checkHealth();
    return () => {
      controller.abort();
    };
  }, [attempt]);
  return (
    <main
      style={{
        fontFamily: 'sans-serif',
        maxWidth: 640,
        margin: '3rem auto',
        padding: '0 1rem',
      }}
    >
      <h1>Web Job Data · Walking Skeleton</h1>
      {state.status === 'loading' && <p>Đang kiểm tra kết nối hệ thống...</p>}
      {state.status === 'ok' && (
        <section>
          <p>Kết nối thông suốt:</p>
          <ul>
            <li>
              API: <strong>{state.apiStatus}</strong>
            </li>
            <li>
              PostgreSQL: <strong>{state.databaseStatus}</strong>
            </li>
          </ul>
        </section>
      )}
      {state.status === 'error' && (
        <section role="alert">
          <p>{state.message}</p>
        </section>
      )}
      <button type="button" onClick={() => setAttempt((prev) => prev + 1)}>
        Thử lại
      </button>
    </main>
  );
}

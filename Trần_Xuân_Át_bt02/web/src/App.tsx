import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Phase = 'idle' | 'active' | 'finished';

export function App() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [duration, setDuration] = useState<number>(60);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [correct, setCorrect] = useState<number>(0);
  const [best, setBest] = useState<number>(Number(localStorage.getItem('mathBest') || '0'));
  const [last, setLast] = useState<number>(Number(localStorage.getItem('mathLast') || '0'));
  const [history, setHistory] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('mathHistory') || '[]'); } catch { return []; }
  });
  const [isConnected, setIsConnected] = useState(false);

  const timerId = useRef<number | null>(null);
  const startedAt = useRef<number>(0);

  useEffect(() => {
    const t = setTimeout(() => setIsConnected(false), 100);
    return () => clearTimeout(t);
  }, []);

  const persist = (lastVal: number, bestVal: number, historyVals: number[]) => {
    localStorage.setItem('mathLast', String(lastVal));
    localStorage.setItem('mathBest', String(bestVal));
    localStorage.setItem('mathHistory', JSON.stringify(historyVals));
  };

  const startOnChain = async (d: number) => {
    // TODO: call IActions.start_quiz(duration_secs=d)
  };
  const endOnChain = async (score: number) => {
    // TODO: call IActions.submit_score(correct_answers=score)
  };

  const start = useCallback(async () => {
    setCorrect(0);
    setTimeLeft(duration);
    setPhase('active');
    startedAt.current = performance.now();
    await startOnChain(duration);

    if (timerId.current) window.clearInterval(timerId.current);
    timerId.current = window.setInterval(() => {
      const elapsed = Math.floor((performance.now() - startedAt.current) / 1000);
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) finish();
    }, 100) as unknown as number;
  }, [duration]);

  const markCorrect = useCallback(() => {
    if (phase !== 'active') return;
    setCorrect((c: number) => c + 1);
  }, [phase]);

  const finish = useCallback(async () => {
    if (timerId.current) {
      window.clearInterval(timerId.current);
      timerId.current = null;
    }
    const score = correct;
    if (phase === 'active') await endOnChain(score);
    setPhase('finished');
    setTimeLeft(0);

    const newLast = score;
    const newBest = Math.max(best, newLast);
    const newHistory = [...history, newLast].slice(-10);
    setLast(newLast);
    setBest(newBest);
    setHistory(newHistory);
    persist(newLast, newBest, newHistory);
  }, [phase, correct, duration, best, history]);

  const reset = useCallback(() => {
    if (timerId.current) { window.clearInterval(timerId.current); timerId.current = null; }
    setPhase('idle');
    setTimeLeft(duration);
    setCorrect(0);
  }, []);

  const color = useMemo(() => {
    if (phase === 'active') return '#16a34a';
    if (phase === 'finished') return '#0ea5e9';
    return '#334155';
  }, [phase]);

  return (
    <div className="container">
      <h1>Math Sprint (Dojo)</h1>
      <p className="sub">Answer as many questions as you can in the time limit. Your best score is saved on-chain (when connected).</p>

      {!isConnected && (
        <div className="status offline">
          <span>🔴 Offline Mode - Scores saved locally</span>
        </div>
      )}

      <div className="panel" style={{ background: color }}>
        {phase === 'idle' && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="msg" style={{ marginBottom: '.5rem' }}>Choose duration and press Start, then tap the button for each correct answer.</div>
            <div style={{ display: 'flex', gap: '.6rem' }}>
              <input type="number" min={10} max={300} value={duration} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDuration(Number(e.target.value))} style={{ width: 90, padding: '.4rem', borderRadius: 6, border: '1px solid #475569', background: '#111827', color: '#e5e7eb' }} />
              <span>seconds</span>
            </div>
          </div>
        )}
        {phase === 'active' && (
          <div className="result" style={{ textAlign: 'center' }}>
            <div className="msg" style={{ marginBottom: '.5rem' }}>Time left: <strong>{timeLeft}s</strong></div>
            <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center' }}>
              <button onClick={markCorrect}>Correct Answer</button>
              <div>Correct: <strong>{correct}</strong></div>
            </div>
          </div>
        )}
        {phase === 'finished' && (
          <div className="result">
            <div>Last Score: <strong>{last}</strong> · Best Score: <strong>{best}</strong></div>
          </div>
        )}
      </div>

      <div className="actions">
        <button onClick={start} disabled={phase === 'active'}>Start</button>
        <button onClick={finish} disabled={phase !== 'active'}>End</button>
        <button onClick={reset}>Reset</button>
      </div>

      {history.length > 0 && (
        <div className="history">
          <h3>Recent Scores</h3>
          <div className="history-list">
            {history.slice().reverse().map((score: number, i: number) => (
              <span key={i} className="time-badge">{score}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

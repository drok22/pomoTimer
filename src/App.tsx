import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';

type Phase = 'focus' | 'shortBreak';

type Durations = Record<Phase, number>;

const DEFAULT_DURATIONS: Durations = {
  focus: 25,
  shortBreak: 5,
};

const PHASE_LABELS: Record<Phase, string> = {
  focus: 'Focus Session',
  shortBreak: 'Short Break',
};

const PHASE_DESCRIPTIONS: Record<Phase, string> = {
  focus: 'Single-task the work that matters. Notifications can wait.',
  shortBreak: 'Step away for a few minutes and reset your attention.',
};

const minutesToSeconds = (minutes: number) => minutes * 60;

const clampMinutes = (minutes: number) => Math.min(Math.max(minutes, 1), 60);

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};

const getNextPhase = (phase: Phase): Phase => (phase === 'focus' ? 'shortBreak' : 'focus');

const App = () => {
  const [durations, setDurations] = useState<Durations>(DEFAULT_DURATIONS);
  const [activePhase, setActivePhase] = useState<Phase>('focus');
  const [secondsRemaining, setSecondsRemaining] = useState(minutesToSeconds(DEFAULT_DURATIONS.focus));
  const [isRunning, setIsRunning] = useState(false);
  const [completedFocusSessions, setCompletedFocusSessions] = useState(0);

  const deadlineRef = useRef<number | null>(null);

  const totalSeconds = minutesToSeconds(durations[activePhase]);
  const progress = Math.min(Math.max((totalSeconds - secondsRemaining) / totalSeconds, 0), 1);
  const progressStyle = {
    '--progress': `${Math.round(progress * 100)}%`,
  } as CSSProperties;

  useEffect(() => {
    document.title = `${formatTime(secondsRemaining)} · ${PHASE_LABELS[activePhase]} · PomoTimer`;
  }, [activePhase, secondsRemaining]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timerId = window.setInterval(() => {
      if (deadlineRef.current === null) {
        return;
      }

      const nextRemaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));

      setSecondsRemaining(nextRemaining);

      if (nextRemaining > 0) {
        return;
      }

      window.clearInterval(timerId);
      deadlineRef.current = null;
      setIsRunning(false);

      if (activePhase === 'focus') {
        setCompletedFocusSessions((current) => current + 1);
      }

      const nextPhase = getNextPhase(activePhase);
      setActivePhase(nextPhase);
      setSecondsRemaining(minutesToSeconds(durations[nextPhase]));
    }, 250);

    return () => {
      window.clearInterval(timerId);
    };
  }, [activePhase, durations, isRunning]);

  const toggleTimer = () => {
    if (isRunning) {
      if (deadlineRef.current !== null) {
        setSecondsRemaining(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
      }

      deadlineRef.current = null;
      setIsRunning(false);
      return;
    }

    deadlineRef.current = Date.now() + secondsRemaining * 1000;
    setIsRunning(true);
  };

  const resetCurrentPhase = () => {
    deadlineRef.current = null;
    setIsRunning(false);
    setSecondsRemaining(minutesToSeconds(durations[activePhase]));
  };

  const jumpToPhase = (phase: Phase) => {
    deadlineRef.current = null;
    setIsRunning(false);
    setActivePhase(phase);
    setSecondsRemaining(minutesToSeconds(durations[phase]));
  };

  const skipForward = () => {
    const nextPhase = getNextPhase(activePhase);

    deadlineRef.current = null;
    setIsRunning(false);
    setActivePhase(nextPhase);
    setSecondsRemaining(minutesToSeconds(durations[nextPhase]));
  };

  const updateDuration = (phase: Phase, delta: number) => {
    setDurations((current) => {
      const nextMinutes = clampMinutes(current[phase] + delta);

      if (nextMinutes === current[phase]) {
        return current;
      }

      const nextDurations = {
        ...current,
        [phase]: nextMinutes,
      };

      if (!isRunning && activePhase === phase) {
        setSecondsRemaining(minutesToSeconds(nextMinutes));
      }

      return nextDurations;
    });
  };

  return (
    <main className="app-shell">
      <section className="app-grid">
        <div className="timer-panel">
          <div className="panel-copy">
            <p className="eyebrow">Pomodoro Timer</p>
            <h1>PomoTimer</h1>
            <p className="lead">{PHASE_DESCRIPTIONS[activePhase]}</p>
          </div>

          <div className="phase-switcher" role="tablist" aria-label="Timer phases">
            {(['focus', 'shortBreak'] as const).map((phase) => (
              <button
                key={phase}
                type="button"
                className={phase === activePhase ? 'phase-pill is-active' : 'phase-pill'}
                onClick={() => jumpToPhase(phase)}
              >
                {PHASE_LABELS[phase]}
              </button>
            ))}
          </div>

          <div className="timer-orbit" style={progressStyle}>
            <div className="timer-core">
              <span className="phase-label">{PHASE_LABELS[activePhase]}</span>
              <strong className="time-display">{formatTime(secondsRemaining)}</strong>
              <span className="timer-status">{isRunning ? 'Running now' : 'Paused'}</span>
            </div>
          </div>

          <div className="action-row">
            <button type="button" className="primary-action" onClick={toggleTimer}>
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button type="button" className="secondary-action" onClick={resetCurrentPhase}>
              Reset
            </button>
            <button type="button" className="secondary-action" onClick={skipForward}>
              Skip
            </button>
          </div>

          <div className="stat-grid">
            <article className="stat-card">
              <span>Completed focus sessions</span>
              <strong>{completedFocusSessions}</strong>
            </article>
            <article className="stat-card">
              <span>Current cycle</span>
              <strong>{completedFocusSessions + 1}</strong>
            </article>
            <article className="stat-card">
              <span>Runtime</span>
              <strong>{window.pomotimer.platform}</strong>
            </article>
          </div>
        </div>

        <aside className="settings-panel">
          <div className="settings-copy">
            <p className="eyebrow">Session Lengths</p>
            <h2>Tune the cycle</h2>
            <p>
              Keep the timer paused while adjusting durations so the current countdown stays predictable.
            </p>
          </div>

          <div className="duration-list">
            {(['focus', 'shortBreak'] as const).map((phase) => (
              <div key={phase} className="duration-card">
                <div>
                  <span className="duration-label">{PHASE_LABELS[phase]}</span>
                  <strong className="duration-value">{durations[phase]} min</strong>
                </div>

                <div className="stepper-row">
                  <button
                    type="button"
                    className="stepper-button"
                    onClick={() => updateDuration(phase, -1)}
                    disabled={isRunning}
                    aria-label={`Decrease ${PHASE_LABELS[phase].toLowerCase()} duration`}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    className="stepper-button"
                    onClick={() => updateDuration(phase, 1)}
                    disabled={isRunning}
                    aria-label={`Increase ${PHASE_LABELS[phase].toLowerCase()} duration`}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="info-card">
            <h3>How it behaves</h3>
            <ul className="info-list">
              <li>When a focus session completes, the app moves to a short break.</li>
              <li>When a break ends, the timer returns to the next focus session.</li>
              <li>Reset restarts the current phase. Skip jumps to the next one.</li>
            </ul>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default App;
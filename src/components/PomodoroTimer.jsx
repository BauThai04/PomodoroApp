import React, { useState, useEffect, useRef } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

const WORK_DURATION = 25 * 60;
const BREAK_DURATION = 5 * 60;

export default function PomodoroTimer() {
  const [secondsLeft, setSecondsLeft] = useState(WORK_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // work | break
  const [history, setHistory] = useState([]);
  const [selectedSound, setSelectedSound] = useState('Clock.mp3');
  const [sessionCount, setSessionCount] = useState(1);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleSessionEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const sendNotification = async () => {
    await LocalNotifications.schedule({
      notifications: [{
        title: '⏰ Pomodoro kết thúc!',
        body: 'Đã đến lúc chuyển phiên.',
        id: Date.now(),
        schedule: { at: new Date(Date.now()) }
      }]
    });

    await Haptics.impact({ style: ImpactStyle.Heavy });
  };

  const playSound = () => {
    const audio = new Audio(`/sounds/${selectedSound}`);
    audio.play();
  };

  const handleSessionEnd = () => {
    const now = new Date().toLocaleTimeString();
    setHistory((prev) => [...prev, `${mode.toUpperCase()} kết thúc lúc ${now}`]);

    sendNotification();
    playSound();

    const nextMode = mode === 'work' ? 'break' : 'work';
    if (nextMode === 'work') {
      setSessionCount((prev) => prev + 1);
    }
    setMode(nextMode);
    setSecondsLeft(nextMode === 'work' ? WORK_DURATION : BREAK_DURATION);
    setIsRunning(false);
  };

  const handleNextSession = () => {
    const nextMode = mode === 'work' ? 'break' : 'work';
    if (nextMode === 'work') {
      setSessionCount((prev) => prev + 1);
    }
    setMode(nextMode);
    setSecondsLeft(nextMode === 'work' ? WORK_DURATION : BREAK_DURATION);
    setIsRunning(false);
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div className={`app-background ${mode === 'work' ? 'work-bg' : 'break-bg'}`}>
      <div className="pomodoro-glass">
        <h1>#{sessionCount} {mode === 'work' ? 'Time to focus' : 'Time to relax'}</h1>
        <div className="timer-display">{formatTime(secondsLeft)}</div>

        <div className="button-group">
        {/* Nút chính: Start hoặc Pause cùng một chỗ */}
        {!isRunning ? (
          <button
            className="btn main-btn work-btn"
            onClick={() => setIsRunning(true)}
          >
            Start
          </button>
        ) : (
          <button
            className="btn main-btn pause-btn"
            onClick={() => setIsRunning(false)}
          >
            Pause
          </button>
        )}

        {/* Nút Reset và Next ở hai góc */}
        <button
          className="btn corner-btn reset-btn"
          onClick={() => {
            setIsRunning(false);
            setSecondsLeft(mode === 'work' ? WORK_DURATION : BREAK_DURATION);
          }}
        >
          Reset
        </button>

        <button
          className="btn corner-btn next-btn"
          onClick={handleNextSession}
        >
          Next
        </button>
      </div>



        <div className="sound-select">
          <label>Âm báo:</label>
          <select value={selectedSound} onChange={(e) => setSelectedSound(e.target.value)}>
            <option value="Clock.mp3">Đồng hồ</option>
            <option value="Iphone.mp3">Iphone</option>
            <option value="Momo.mp3">Momo</option>
            <option value="Tinder.mp3">Tinder</option>
          </select>
        </div>

        <h3>Lịch sử phiên</h3>
        <ul className="history-list">
          {history.map((entry, idx) => <li key={idx}>{entry}</li>)}
        </ul>
      </div>
    </div>
  );
}

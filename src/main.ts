interface TimerState {
  isRunning: boolean;
  isWorkSession: boolean;
  timeLeft: number;
  workDuration: number;
  breakDuration: number;
  completedPomodoros: number;
  intervalId: number | null;
}

const state: TimerState = {
  isRunning: false,
  isWorkSession: true,
  timeLeft: 25 * 60,
  workDuration: 25,
  breakDuration: 5,
  completedPomodoros: 0,
  intervalId: null,
};

const elements = {
  time: document.getElementById('time') as HTMLSpanElement,
  sessionLabel: document.getElementById('session-label') as HTMLSpanElement,
  startBtn: document.getElementById('start-btn') as HTMLButtonElement,
  resetBtn: document.getElementById('reset-btn') as HTMLButtonElement,
  workTime: document.getElementById('work-time') as HTMLSpanElement,
  breakTime: document.getElementById('break-time') as HTMLSpanElement,
  workMinus: document.getElementById('work-minus') as HTMLButtonElement,
  workPlus: document.getElementById('work-plus') as HTMLButtonElement,
  breakMinus: document.getElementById('break-minus') as HTMLButtonElement,
  breakPlus: document.getElementById('break-plus') as HTMLButtonElement,
  completedCount: document.getElementById('completed-count') as HTMLSpanElement,
  timerProgress: document.querySelector('.timer-progress') as SVGCircleElement,
};

const CIRCUMFERENCE = 2 * Math.PI * 90;

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay(): void {
  elements.time.textContent = formatTime(state.timeLeft);
  elements.sessionLabel.textContent = state.isWorkSession ? '专注' : '休息';
  elements.startBtn.textContent = state.isRunning ? '暂停' : '开始';
  elements.workTime.textContent = state.workDuration.toString();
  elements.breakTime.textContent = state.breakDuration.toString();
  elements.completedCount.textContent = state.completedPomodoros.toString();

  const totalTime = state.isWorkSession ? state.workDuration * 60 : state.breakDuration * 60;
  const progress = state.timeLeft / totalTime;
  const offset = CIRCUMFERENCE * (1 - progress);
  elements.timerProgress.style.strokeDashoffset = offset.toString();
}

function tick(): void {
  if (state.timeLeft > 0) {
    state.timeLeft--;
    updateDisplay();
  } else {
    if (state.isWorkSession) {
      state.completedPomodoros++;
      state.isWorkSession = false;
      state.timeLeft = state.breakDuration * 60;
      elements.timerProgress.style.stroke = '#27ae60';
    } else {
      state.isWorkSession = true;
      state.timeLeft = state.workDuration * 60;
      elements.timerProgress.style.stroke = 'var(--tomato-red)';
    }
    updateDisplay();
  }
}

function startTimer(): void {
  if (state.isRunning) {
    clearInterval(state.intervalId!);
    state.isRunning = false;
  } else {
    state.intervalId = setInterval(tick, 1000) as unknown as number;
    state.isRunning = true;
  }
  updateDisplay();
}

function resetTimer(): void {
  if (state.intervalId) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
  state.isRunning = false;
  state.isWorkSession = true;
  state.timeLeft = state.workDuration * 60;
  elements.timerProgress.style.stroke = 'var(--tomato-red)';
  updateDisplay();
}

function adjustTime(type: 'work' | 'break', delta: number): void {
  if (state.isRunning) return;

  if (type === 'work') {
    state.workDuration = Math.max(1, Math.min(60, state.workDuration + delta));
    if (state.isWorkSession) {
      state.timeLeft = state.workDuration * 60;
    }
  } else {
    state.breakDuration = Math.max(1, Math.min(30, state.breakDuration + delta));
    if (!state.isWorkSession) {
      state.timeLeft = state.breakDuration * 60;
    }
  }
  updateDisplay();
}

window.addEventListener('DOMContentLoaded', () => {
  elements.startBtn.addEventListener('click', startTimer);
  elements.resetBtn.addEventListener('click', resetTimer);
  elements.workMinus.addEventListener('click', () => adjustTime('work', -5));
  elements.workPlus.addEventListener('click', () => adjustTime('work', 5));
  elements.breakMinus.addEventListener('click', () => adjustTime('break', -1));
  elements.breakPlus.addEventListener('click', () => adjustTime('break', 1));

  updateDisplay();
});

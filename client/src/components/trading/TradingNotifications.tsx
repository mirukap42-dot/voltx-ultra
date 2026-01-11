import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface NotificationState {
  type: 'enhanced' | 'simple' | null;
  data: {
    profit?: number;
    target?: number;
    totalTrades?: number;
    winRate?: number;
    title?: string;
    message?: string;
  } | null;
  isClosing?: boolean;
}

let notificationState: NotificationState = { type: null, data: null, isClosing: false };
let listeners: Set<() => void> = new Set();
let autoCloseTimer: number | null = null;
let closeAnimationTimer: number | null = null;

const notify = (state: NotificationState) => {
  notificationState = state;
  listeners.forEach((listener) => listener());
};

const clearNotificationStateImmediate = () => {
  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer);
    autoCloseTimer = null;
  }
  if (closeAnimationTimer) {
    clearTimeout(closeAnimationTimer);
    closeAnimationTimer = null;
  }
  notificationState = { type: null, data: null, isClosing: false };
};

export const closeNotification = () => {
  if (!notificationState.type) {
    clearNotificationStateImmediate();
    notify(notificationState);
    return;
  }

  if (autoCloseTimer) {
    clearTimeout(autoCloseTimer);
    autoCloseTimer = null;
  }
  if (closeAnimationTimer) {
    clearTimeout(closeAnimationTimer);
    closeAnimationTimer = null;
  }

  const closingState: NotificationState = {
    ...notificationState,
    isClosing: true,
  };

  notify(closingState);

  closeAnimationTimer = window.setTimeout(() => {
    clearNotificationStateImmediate();
    notify(notificationState);
  }, 300);
};

export const showTakeProfitNotification = (
  profit: number,
  target: number,
  totalTrades: number,
  winRate: number
) => {
  // Immediately clear any existing notification state (no closing animation when replacing)
  clearNotificationStateImmediate();

  notify({
    type: 'enhanced',
    data: { profit, target, totalTrades, winRate },
    isClosing: false,
  });

  // Play win sound
  const winSound = document.getElementById('winSound') as HTMLAudioElement | null;
  if (winSound && typeof winSound.play === 'function') {
    try {
      winSound.currentTime = 0;
      winSound.play();
    } catch {
      // ignore autoplay errors
    }
  }

  // No auto-close: user must manually confirm the notification
};

export const showLossNotification = (
  type: 'stop_loss' | 'consecutive_losses' | 'total_losses',
  amount: number
) => {
  // Immediately clear any existing notification state (no closing animation when replacing)
  clearNotificationStateImmediate();

  let title = '';
  let message = '';

  switch (type) {
    case 'stop_loss':
      title = 'Stop-Loss Level Reached';
      message = `Your session has reached the stop-loss level of $${amount.toFixed(
        2
      )}. Trading is paused to protect your capital.`;
      break;
    case 'consecutive_losses':
      title = 'Consecutive Loss Limit Reached';
      message = `You've reached your limit of ${amount} consecutive losses. Trading is paused so you can reassess market conditions.`;
      break;
    case 'total_losses':
      title = 'Daily Loss Limit Reached';
      message = `You've reached your maximum allowed loss of $${amount.toFixed(
        2
      )} for this session. Trading is paused to keep risk in check.`;
      break;
  }

  notify({
    type: 'simple',
    data: { title, message },
    isClosing: false,
  });

  // Play loss sound
  const lossSound = document.getElementById('lossSound') as HTMLAudioElement | null;
  if (lossSound && typeof lossSound.play === 'function') {
    try {
      lossSound.currentTime = 0;
      lossSound.play();
    } catch {
      // ignore autoplay errors
    }
  }

  // No auto-close: user must manually confirm the notification
};

export function TradingNotifications() {
  const [state, setState] = useState<NotificationState>(notificationState);
  const enhancedRef = useRef<HTMLDivElement>(null);
  const simpleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const listener = () => {
      setState({ ...notificationState });
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.type) {
        closeNotification();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [state.type]);

  // Always keep audio elements mounted so global functions can play sounds
  const audioElements = (
    <>
      <audio
        id="winSound"
        src="https://assets.mixkit.co/sfx/preview/mixkit-coin-win-1939.mp3"
        preload="auto"
      />
      <audio
        id="lossSound"
        src="https://assets.mixkit.co/sfx/preview/mixkit-losing-bleeps-2026.mp3"
        preload="auto"
      />
    </>
  );

  if (!state.type) {
    return audioElements;
  }

  return (
    <>
      {audioElements}

      {/* Enhanced Notification (Take Profit) */}
      {state.type === 'enhanced' && state.data && (
        <div
          ref={enhancedRef}
          className={cn(
            'fixed inset-0 z-[9999] flex items-center justify-center p-4',
            state.isClosing
              ? 'trading-notification-fade-out'
              : 'trading-notification-fade-in'
          )}
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
        >
          <div className="w-full max-w-[450px] rounded-xl p-[30px] border-2 border-success bg-gradient-to-br from-success/15 to-primary/15 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
            <div className="text-center mb-4">
              <div className="text-[60px] mb-3">🎯</div>
              <h3 className="text-xl font-bold text-success mb-2">
                Profit Target Reached
              </h3>
              <p className="text-sm text-muted-foreground">
                Your VOLTX ULTRA session has hit its profit target. Trading is paused to secure these gains.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-card/50 rounded-lg p-3 border border-border/50">
                <div className="text-2xl font-bold text-success mb-1">
                  ${state.data.profit?.toFixed(2) ?? '0.00'}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Profit Earned
                </div>
              </div>
              <div className="bg-card/50 rounded-lg p-3 border border-border/50">
                <div className="text-2xl font-bold text-primary mb-1">
                  ${state.data.target?.toFixed(2) ?? '0.00'}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Target
                </div>
              </div>
            </div>

            <button
              onClick={closeNotification}
              className="w-full py-3 px-4 bg-success hover:bg-success/90 text-white font-semibold rounded-lg transition-colors duration-200"
              type="button"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Simple Notification (Losses) */}
      {state.type === 'simple' && state.data && (
        <div
          ref={simpleRef}
          className={cn(
            'fixed inset-0 z-[9999] flex items-center justify-center p-4',
            state.isClosing
              ? 'trading-notification-fade-out'
              : 'trading-notification-fade-in'
          )}
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
        >
          <div className="w-full max-w-[450px] rounded-xl p-[30px] border border-destructive/30 bg-card/95 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
            <h3 className="text-xl font-bold text-destructive mb-3 text-center">
              {state.data.title}
            </h3>
            <p className="text-sm text-muted-foreground/80 mb-6 text-center leading-relaxed">
              {state.data.message}
            </p>
            <button
              onClick={closeNotification}
              className="w-full py-3 px-4 border-2 border-destructive text-destructive hover:bg-destructive/10 font-semibold rounded-lg transition-colors duration-200"
              type="button"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
}


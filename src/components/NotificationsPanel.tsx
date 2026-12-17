import { useEffect } from 'react';
import type { AppNotification } from '../types';
import { Icon } from './Icon';

interface NotificationsPanelProps {
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onAction: (notification: AppNotification) => void;
}

export function NotificationsPanel({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onAction,
}: NotificationsPanelProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end items-start bg-on-surface/25 backdrop-blur-[1px] p-3 pt-16 sm:p-6 sm:pt-18"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-enter w-full max-w-sm rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/20">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">Notifications</h2>
            <p className="text-xs text-outline">
              {unreadCount === 0 ? 'All caught up' : `${unreadCount} unread`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="w-8 h-8 rounded-full flex items-center justify-center text-outline hover:bg-surface-container cursor-pointer"
            >
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
        </div>

        <div className="divide-y divide-outline-variant/15 max-h-[65dvh] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-outline">No alerts yet.</div>
          ) : (
            notifications.map((item) => {
              const iconName =
                item.type === 'water'
                  ? 'water_drop'
                  : item.type === 'energy'
                    ? 'bolt'
                    : 'insights';
              const iconTone =
                item.type === 'water'
                  ? 'bg-secondary-container/10 text-secondary'
                  : item.type === 'energy'
                    ? 'bg-primary-container/20 text-primary'
                    : 'bg-surface-container text-on-surface';

              return (
                <div
                  key={item.id}
                  className={`p-4 flex items-start gap-3.5 transition-colors ${
                    item.read ? 'bg-surface-container-lowest' : 'bg-surface-container-low/70'
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 ${iconTone}`}>
                    <Icon name={iconName} className="text-[18px]" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-on-surface truncate">
                        {item.title}
                      </h3>
                      <span className="text-[11px] text-outline whitespace-nowrap shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-outline leading-relaxed">{item.message}</p>
                    {item.actionLabel && (
                      <button
                        type="button"
                        onClick={() => onAction(item)}
                        className="mt-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        {item.actionLabel}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

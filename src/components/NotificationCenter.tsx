import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Volume2,
  VolumeX,
  Trash2,
  X,
} from 'lucide-react';

interface AccessibleNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface NotificationPreferences {
  soundEnabled: boolean;
}

interface NotificationCenterProps {
  userEmail: string;
}

const EVENT_NAME = 'sti:accessible-notification';

export default function NotificationCenter({
  userEmail,
}: NotificationCenterProps) {
  const normalizedEmail = userEmail.trim().toLowerCase();
  const storageKey = `sti_notifications_${normalizedEmail}`;
  const preferencesKey = `sti_notification_preferences_${normalizedEmail}`;

  const [notifications, setNotifications] = useState<AccessibleNotification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    soundEnabled: false,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(() => {
    setStorageLoaded(false);

    try {
      const savedNotifications = localStorage.getItem(storageKey);
      const savedPreferences = localStorage.getItem(preferencesKey);

      const parsedNotifications = savedNotifications
        ? JSON.parse(savedNotifications)
        : [];

      const parsedPreferences = savedPreferences
        ? JSON.parse(savedPreferences)
        : {};

      setNotifications(
        Array.isArray(parsedNotifications) ? parsedNotifications : [],
      );
      setPreferences({
        soundEnabled: parsedPreferences?.soundEnabled === true,
      });
    } catch {
      setNotifications([]);
      setPreferences({ soundEnabled: false });
    }

    setStorageLoaded(true);
  }, [storageKey, preferencesKey]);

  useEffect(() => {
    if (!storageLoaded) return;

    localStorage.setItem(storageKey, JSON.stringify(notifications));
  }, [notifications, storageKey, storageLoaded]);

  useEffect(() => {
    if (!storageLoaded) return;

    localStorage.setItem(preferencesKey, JSON.stringify(preferences));
  }, [preferences, preferencesKey, storageLoaded]);

  useEffect(() => {
    const handleNotification = (event: Event) => {
      const detail = (
        event as CustomEvent<Partial<AccessibleNotification> & {
          recipientEmail?: string;
        }>
      ).detail;

      if (!detail?.title || !detail?.message) return;

      if (
        detail.recipientEmail &&
        detail.recipientEmail.trim().toLowerCase() !== normalizedEmail
      ) {
        return;
      }

      const notification: AccessibleNotification = {
        id: detail.id || `${Date.now()}-${Math.random()}`,
        title: detail.title,
        message: detail.message,
        createdAt: detail.createdAt || new Date().toISOString(),
        read: false,
      };

      if (notifications.some((item) => item.id === notification.id)) {
        return;
      }

      if (preferences.soundEnabled) {
        playNotificationSound();
      }

      setNotifications((previous) => {
        if (previous.some((item) => item.id === notification.id)) {
          return previous;
        }

        return [notification, ...previous].slice(0, 100);
      });
    };

    window.addEventListener(EVENT_NAME, handleNotification);

    return () => {
      window.removeEventListener(EVENT_NAME, handleNotification);
    };
  }, [normalizedEmail, notifications, preferences.soundEnabled]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true })),
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const audioContextRef = useRef<AudioContext | null>(null);

  const playNotificationSound = () => {
    const audioContext = audioContextRef.current;

    if (!audioContext || audioContext.state !== 'running') return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.setValueAtTime(880, now + 0.13);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.025);
    gain.gain.setValueAtTime(0.16, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.34);
  };

  const toggleSound = () => {
    if (!preferences.soundEnabled) {
      try {
        const audioContext =
          audioContextRef.current || new window.AudioContext();

        audioContextRef.current = audioContext;
        void audioContext.resume();

        setPreferences((previous) => ({
          ...previous,
          soundEnabled: true,
        }));
      } catch (error) {
        console.error('[STI] Não foi possível ativar o áudio:', error);
      }

      return;
    }

    setPreferences((previous) => ({
      ...previous,
      soundEnabled: false,
    }));
  };

  const markAsRead = (id: string) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    );
  };

  return (
    <div className="sti-notification-widget">
      <button
        type="button"
        className="sti-notification-trigger"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={`Notificações: ${unreadCount} não lidas`}
        aria-expanded={isOpen}
        aria-controls="sti-notification-panel"
      >
        <Bell size={23} aria-hidden="true" />

        {unreadCount > 0 && (
          <span className="sti-notification-count" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          id="sti-notification-panel"
          className="sti-notification-panel"
          aria-label="Central de Notificações Acessíveis"
        >
          <header className="sti-notification-header">
            <div>
              <h2>Notificações</h2>
              <p aria-live="polite">{unreadCount} não lidas</p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar notificações"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>

          <div className="sti-notification-actions">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={16} aria-hidden="true" />
              Marcar todas como lidas
            </button>

            <button
              type="button"
              onClick={clearNotifications}
              disabled={notifications.length === 0}
            >
              <Trash2 size={16} aria-hidden="true" />
              Limpar
            </button>
          </div>

          <div className="sti-notification-preferences">
            <span>Alertas sonoros</span>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={preferences.soundEnabled}
            >
              {preferences.soundEnabled ? (
                <>
                  <Volume2 size={17} aria-hidden="true" />
                  Ativados
                </>
              ) : (
                <>
                  <VolumeX size={17} aria-hidden="true" />
                  Desativados
                </>
              )}
            </button>
          </div>

          <div
            className="sti-notification-list"
            aria-live="polite"
            aria-relevant="additions"
          >
            {notifications.length === 0 ? (
              <p className="sti-notification-empty">
                Você ainda não possui notificações.
              </p>
            ) : (
              notifications.map((item) => (
                <article
                  key={item.id}
                  className={`sti-notification-item ${item.read ? '' : 'unread'}`}
                >
                  <div className="sti-notification-item-heading">
                    <strong>{item.title}</strong>

                    {!item.read && (
                      <span className="sti-notification-unread">
                        Não lida
                      </span>
                    )}
                  </div>

                  <p>{item.message}</p>

                  <time dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleString('pt-BR')}
                  </time>

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(item.id)}
                    >
                      Marcar como lida
                    </button>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}

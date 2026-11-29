import type { HydrationScheduleConfig, ReminderRule } from '../types/tracker';
import { buildNativeNotificationSpecs } from '../utils/notificationPlanner';

const DEWDROP_CHANNEL_ID = 'dewdrop-reminders';
const SCHEDULED_ID_MIN = 10000;
const SCHEDULED_ID_MAX = 89999;

interface CapacitorLocalNotificationItem {
  id: number;
  title: string;
  body: string;
  channelId?: string;
  schedule?: {
    at?: Date;
    on?: {
      weekday?: number;
      hour: number;
      minute: number;
    };
    repeats?: boolean;
    allowWhileIdle?: boolean;
  };
}

interface CapacitorLocalNotificationsPlugin {
  checkPermissions: () => Promise<{ display: string }>;
  requestPermissions: () => Promise<{ display: string }>;
  createChannel?: (channel: {
    id: string;
    name: string;
    description?: string;
    importance?: number;
    visibility?: number;
    vibration?: boolean;
  }) => Promise<void>;
  getPending: () => Promise<{ notifications: Array<{ id: number }> }>;
  cancel: (options: { notifications: Array<{ id: number }> }) => Promise<void>;
  schedule: (options: {
    notifications: CapacitorLocalNotificationItem[];
  }) => Promise<{ notifications: Array<{ id: number }> }>;
}

function getNativePlugin(): CapacitorLocalNotificationsPlugin | null {
  if (typeof window === 'undefined') return null;
  const cap = (
    window as unknown as {
      Capacitor?: {
        isNativePlatform?: () => boolean;
        Plugins?: { LocalNotifications?: CapacitorLocalNotificationsPlugin };
      };
    }
  ).Capacitor;

  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.LocalNotifications ?? null;
}

export function hasNativeNotifications(): boolean {
  return getNativePlugin() !== null;
}

function mapCapacitorPermission(display: string): NotificationPermission {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  return 'default';
}

async function ensureAndroidChannel(plugin: CapacitorLocalNotificationsPlugin): Promise<void> {
  if (typeof plugin.createChannel !== 'function') return;
  try {
    await plugin.createChannel({
      id: DEWDROP_CHANNEL_ID,
      name: 'Dewdrop Reminders',
      description: 'Daily hydration and habit check-in reminders',
      importance: 4, // High (shows heads-up banner & sound on Android)
      visibility: 1, // Public on lock screen
      vibration: true,
    });
  } catch {
    // Ignore on iOS or unsupported devices
  }
}

export async function getDeviceNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  const plugin = getNativePlugin();
  if (plugin) {
    try {
      const res = await plugin.checkPermissions();
      return mapCapacitorPermission(res.display);
    } catch {
      return 'default';
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    return window.Notification.permission;
  }
  return 'unsupported';
}

export async function requestDeviceNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  const plugin = getNativePlugin();
  if (plugin) {
    try {
      const res = await plugin.requestPermissions();
      const mapped = mapCapacitorPermission(res.display);
      if (mapped === 'granted') {
        await ensureAndroidChannel(plugin);
      }
      return mapped;
    } catch {
      return 'denied';
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      return await window.Notification.requestPermission();
    } catch {
      return 'denied';
    }
  }
  return 'unsupported';
}

export async function sendImmediateDeviceNotification(
  title: string,
  body: string
): Promise<boolean> {
  const plugin = getNativePlugin();
  if (plugin) {
    try {
      let status: NotificationPermission | 'unsupported' = mapCapacitorPermission(
        (await plugin.checkPermissions()).display
      );
      if (status === 'default') {
        status = await requestDeviceNotificationPermission();
      }
      if (status !== 'granted') return false;

      await ensureAndroidChannel(plugin);
      const id = 90000 + (Date.now() % 9000);
      await plugin.schedule({
        notifications: [
          {
            id,
            title,
            body,
            channelId: DEWDROP_CHANNEL_ID,
            schedule: {
              at: new Date(Date.now() + 1200),
              allowWhileIdle: true,
            },
          },
        ],
      });
      return true;
    } catch {
      return false;
    }
  }

  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    window.Notification.permission === 'granted'
  ) {
    try {
      new window.Notification(title, {
        body,
        tag: 'dewdrop-alert',
      });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function syncNativeScheduledNotifications(params: {
  reminders: ReminderRule[];
  hydrationSchedule: HydrationScheduleConfig;
  hydrationTitle: string;
  hydrationBody: string;
  defaultHabitBody: string;
}): Promise<number> {
  const plugin = getNativePlugin();
  if (!plugin) return 0;

  try {
    const perm = mapCapacitorPermission((await plugin.checkPermissions()).display);
    if (perm !== 'granted') return 0;

    await ensureAndroidChannel(plugin);

    // Cancel previously scheduled Dewdrop recurring reminders before rescheduling
    const pending = await plugin.getPending();
    const toCancel = (pending.notifications || []).filter(
      (n) => n.id >= SCHEDULED_ID_MIN && n.id <= SCHEDULED_ID_MAX
    );
    if (toCancel.length > 0) {
      await plugin.cancel({ notifications: toCancel.map((n) => ({ id: n.id })) });
    }

    const specs = buildNativeNotificationSpecs(params);
    if (specs.length === 0) return 0;

    await plugin.schedule({
      notifications: specs.map((spec) => ({
        id: spec.id,
        title: spec.title,
        body: spec.body,
        channelId: DEWDROP_CHANNEL_ID,
        schedule: {
          on:
            typeof spec.weekday === 'number'
              ? { weekday: spec.weekday, hour: spec.hour, minute: spec.minute }
              : { hour: spec.hour, minute: spec.minute },
          repeats: true,
          allowWhileIdle: true,
        },
      })),
    });

    return specs.length;
  } catch {
    return 0;
  }
}

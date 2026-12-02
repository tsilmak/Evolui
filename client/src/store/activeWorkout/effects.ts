import { isRunningInExpoGo } from 'expo';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Platform } from 'react-native';

import { skipRest } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore, type Rest } from '@/store/activeWorkout/store';

const KEEP_AWAKE_TAG = 'active-workout';
const REST_NOTIFICATION_ID = 'rest-end';
const REST_CHANNEL_ID = 'rest';

const supportsNotifications =
  Platform.OS === 'ios' || (Platform.OS === 'android' && !isRunningInExpoGo());

let restTimeout: ReturnType<typeof setTimeout> | undefined;

useActiveWorkoutStore.subscribe((state, prev) => {
  if (state.rest !== prev.rest) {
    scheduleRestEnd(state.rest);
    scheduleRestNotification(state.rest).catch(console.warn);
  }

  const isActive = state.startedAt !== null;
  const wasActive = prev.startedAt !== null;

  if (isActive && !wasActive) {
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(console.warn);
    requestNotificationPermission().catch(console.warn);
  }

  if (!isActive && wasActive) {
    deactivateKeepAwake(KEEP_AWAKE_TAG).catch(console.warn);
  }
});

function scheduleRestEnd(rest: Rest | null) {
  clearTimeout(restTimeout);
  if (!rest) return;

  restTimeout = setTimeout(() => {
    const endedOnTime = Date.now() - rest.endsAt < 1000;
    if (endedOnTime) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    skipRest();
  }, rest.endsAt - Date.now());
}

async function scheduleRestNotification(rest: Rest | null) {
  if (!supportsNotifications) return;

  const Notifications = await import('expo-notifications');

  if (!rest || rest.endsAt <= Date.now()) {
    await Notifications.cancelScheduledNotificationAsync(REST_NOTIFICATION_ID);
    return;
  }

  await Notifications.scheduleNotificationAsync({
    identifier: REST_NOTIFICATION_ID,
    content: { title: 'Descanso terminado', body: 'Está na hora da próxima série.', sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: rest.endsAt,
      channelId: REST_CHANNEL_ID,
    },
  });
}

async function requestNotificationPermission() {
  if (!supportsNotifications) return;

  const Notifications = await import('expo-notifications');

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REST_CHANNEL_ID, {
      name: 'Descanso',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  await Notifications.requestPermissionsAsync();
}

import * as Notifications from 'expo-notifications';

/**
 * Request notification permissions and return a normalized boolean.
 */
export async function requestNotificationPermissionsAsync() {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (e) {
    console.warn('Notifications: permission request failed', e);
    return false;
  }
}

/**
 * Get current permission status without prompting.
 */
export async function getNotificationPermissionStatusAsync() {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status || 'undetermined';
  } catch (e) {
    console.warn('Notifications: getPermissions failed', e);
    return 'undetermined';
  }
}

/**
 * Schedule a local notification - only if permissions exist.
 * Returns the scheduled notification id, or null on failure.
 */
export async function scheduleLocalNotificationAsync(title, body) {
  try {
    const status = await getNotificationPermissionStatusAsync();
    if (status !== 'granted') {
      console.warn('Notifications: permission not granted, skipping schedule');
      return null;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: null,
    });
    return id;
  } catch (e) {
    console.warn('Notifications: schedule failed', e);
    return null;
  }
}

export default {
  requestNotificationPermissionsAsync,
  scheduleLocalNotificationAsync,
  getNotificationPermissionStatusAsync,
};

import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Register device for push notifications
export const registerForPushNotificationsAsync = async () => {
  let token;

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") return null;

    try {
      // Expo Go might throw if push token is not available
      token = (await Notifications.getExpoPushTokenAsync()).data;
    } catch (err) {
      console.warn("Push token not available in Expo Go:", err);
      token = null;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
      });
    }
  } catch (err) {
    console.error("Error registering for push notifications:", err);
    token = null;
  }

  return token;
};

// Schedule a daily notification at specific hour & minute
export const scheduleDailyNotification = async (
  hour: number,
  minute: number,
  message: string
) => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Reminder",
        body: message,
      },
      trigger: {
        hour,
        minute,
        repeats: true,
        type: "calendar", // ✅ required type
      } as Notifications.CalendarTriggerInput,
    });
  } catch (err) {
    console.warn("Failed to schedule notification:", err);
  }
};


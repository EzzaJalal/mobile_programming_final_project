import { AuthProvider } from "@/contexts/authContext";
import { useRouter, Stack } from "expo-router";
import React, { useEffect } from "react";
import { CurrencyProvider } from "@/contexts/currencyContext";
import { ThemeProvider } from "@/contexts/themeContext";
import {
  registerForPushNotificationsAsync,
  scheduleDailyNotification,
} from "@/services/notificationService";

function StackLayout() {
  const router = useRouter();

  useEffect(() => {
    registerForPushNotificationsAsync();
    scheduleDailyNotification(9, 0, "Don't forget to log your expenses today!");
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(modals)/transactionModal" options={{ presentation: "modal" }} />
      <Stack.Screen name="(modals)/walletModal" options={{ presentation: "modal" }} />
      <Stack.Screen name="(modals)/categoryModal" options={{ presentation: "modal" }} />
      <Stack.Screen name="(modals)/budgetModal" options={{ presentation: "modal" }} />
      <Stack.Screen name="(modals)/profileModal" options={{ presentation: "modal" }} />
      <Stack.Screen name="(modals)/searchModal" options={{ presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CurrencyProvider>
          <StackLayout />
        </CurrencyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}


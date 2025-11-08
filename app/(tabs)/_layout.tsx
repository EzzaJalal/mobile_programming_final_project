import { StyleSheet } from "react-native";
import React from "react";
import { Tabs } from "expo-router";
import CustomTabs from "@/components/CustomTabs";
import { useTheme } from "@/contexts/themeContext";
import { colors } from "@/constants/theme";

const _layout = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Tabs
      tabBar={CustomTabs}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? colors.darkBackground : colors.lightBackground,
        },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="statistics" />
      <Tabs.Screen name="wallet" />
      <Tabs.Screen name="budgets" /> 
      <Tabs.Screen name="profile" />
    </Tabs>
  );
};

export default _layout;

const styles = StyleSheet.create({});


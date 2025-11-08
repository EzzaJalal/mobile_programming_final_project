import { ActivityIndicator, ActivityIndicatorProps, View } from "react-native";
import React from "react";
import { colors } from "@/constants/theme";
import { useTheme } from "@/contexts/themeContext";

const Loading = ({ size = "large", color }: ActivityIndicatorProps) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size={size} color={color || (isDark ? colors.primary : colors.primaryLight)} />
    </View>
  );
};

export default Loading;

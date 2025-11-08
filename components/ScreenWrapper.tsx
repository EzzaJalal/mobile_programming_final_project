import { Dimensions, Platform, StyleSheet, View } from "react-native";
import React from "react";
import { ScreenWrapperProps } from "@/types";
import { colors } from "@/constants/theme";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/contexts/themeContext";

const { height } = Dimensions.get("window");

const ScreenWrapper = ({ style, children }: ScreenWrapperProps) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  let paddingTop = Platform.OS === "ios" ? height * 0.06 : 50;

  return (
    <View style={[{ paddingTop, flex: 1, backgroundColor: isDark ? colors.neutral900 : colors.lightBackground }, style]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {children}
    </View>
  );
};

export default ScreenWrapper;


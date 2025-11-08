import { Platform, StyleSheet, View } from "react-native";
import React from "react";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { ModalWrapperProps } from "@/types";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/contexts/themeContext";

const isIos = Platform.OS === "ios";

const ModalWrapper = ({ style, children, bg }: ModalWrapperProps) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <View style={[styles.container, { backgroundColor: bg || (isDark ? colors.neutral800 : colors.lightBackground) }, style]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {children}
    </View>
  );
};

export default ModalWrapper;

const styles = StyleSheet.create({
  container: {
    paddingTop: isIos ? spacingX._15 : 50,
    paddingBottom: isIos ? spacingY._20 : spacingY._10,
    flex: 1,
  },
});


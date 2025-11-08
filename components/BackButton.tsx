import { StyleSheet, TouchableOpacity } from "react-native";
import React from "react";
import { Router, useRouter } from "expo-router";
import { colors, radius } from "@/constants/theme";
import { CaretLeft } from "phosphor-react-native";
import { verticalScale } from "@/utils/styling";
import { BackButtonProps } from "@/types";
import { useTheme } from "@/contexts/themeContext"; // ✅ theme hook

const BackButton = ({ style, iconSize = 26 }: BackButtonProps) => {
  const router: Router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <TouchableOpacity
      onPress={() => router.back()}
      style={[
        styles.button,
        { backgroundColor: isDark ? colors.neutral600 : colors.neutral200 },
        style && style,
      ]}
    >
      <CaretLeft
        size={verticalScale(iconSize)}
        color={isDark ? colors.white : colors.neutral900}
        weight="bold"
      />
    </TouchableOpacity>
  );
};

export default BackButton;

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-start",
    borderRadius: radius._12,
    borderCurve: "continuous",
    padding: 5,
  },
});


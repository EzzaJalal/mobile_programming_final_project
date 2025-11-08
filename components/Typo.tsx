import React from "react";
import { StyleSheet, Text, TextStyle } from "react-native";
import { verticalScale } from "@/utils/styling";
import { colors } from "@/constants/theme";
import { TypoProps } from "@/types";
import { useTheme } from "@/contexts/themeContext";

const Typo = ({
  size,
  color,
  fontWeight = "400",
  children,
  style,
  textProps = {},
}: TypoProps) => {
  const { theme } = useTheme();
  const defaultColor =
    color || (theme === "dark" ? colors.white : colors.neutral800); // ✅ auto adaptive

  const textStyle: TextStyle = {
    fontSize: size ? verticalScale(size) : verticalScale(18),
    color: defaultColor,
    fontWeight,
  };

  return (
    <Text style={[textStyle, style]} {...textProps}>
      {children}
    </Text>
  );
};

export default Typo;



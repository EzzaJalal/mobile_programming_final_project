import { StyleSheet, View } from "react-native";
import React from "react";
import { HeaderProps } from "@/types";
import Typo from "./Typo";
import { useTheme } from "@/contexts/themeContext";
import { colors } from "@/constants/theme";

const Header = ({ title = "", leftIcon, style }: HeaderProps) => {
  const { theme } = useTheme();
  const backgroundColor =
    theme === "dark" ? colors.darkBackground : colors.lightBackground;

  return (
    <View style={[styles.container, { backgroundColor }, style && style]}>
      {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
      {title && (
        <Typo
          size={22}
          fontWeight={"600"}
          color={theme === "dark" ? colors.white : colors.neutral900} // ✅ adaptive
          style={{
            textAlign: "center",
            width: leftIcon ? "82%" : "100%",
          }}
        >
          {title}
        </Typo>
      )}
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    flexDirection: "row",
    paddingVertical: 4,
  },
  leftIcon: {
    alignSelf: "flex-start",
  },
});


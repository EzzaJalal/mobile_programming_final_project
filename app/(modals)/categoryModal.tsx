import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { useTheme } from "@/contexts/themeContext";
import { colors } from "@/constants/theme";

const CategoryModal = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <View style={[styles.container, { backgroundColor: isDark ? colors.neutral900 : colors.neutral100 }]}>
      <Text style={{ color: isDark ? colors.white : colors.neutral900 }}>CategoryModal</Text>
    </View>
  );
};

export default CategoryModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});


import React, { useState } from "react";
import { View, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { expenseCategories, incomeCategory } from "@/constants/data";
import Typo from "./Typo";
import { colors, radius, spacingY, spacingX } from "@/constants/theme";
import { useTheme } from "@/contexts/themeContext";
import { verticalScale } from "@/utils/styling";

export default function CategorySelect({ value, onChange, type = "expense" }: {
  value: string;
  onChange: (val: string) => void;
  type?: "expense" | "income";
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const categories = type === "income" 
    ? [incomeCategory]
    : Object.values(expenseCategories);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacingY._10 }}>
      <View style={styles.list}>
        {categories.map((c) => {
          const Icon = c.icon;
          const isSelected = value === c.value;
          return (
            <TouchableOpacity
              key={c.value}
              style={[
                styles.item,
                {
                  backgroundColor: isSelected ? colors.primary : (isDark ? colors.neutral800 : colors.neutral200)
                }
              ]}
              onPress={() => onChange(c.value)}
            >
              <Icon size={verticalScale(27)} color={isSelected ? colors.white : colors.neutral400} />
              <Typo size={13} color={isSelected ? colors.white : (isDark ? colors.white : colors.neutral900)}>
                {c.label}
              </Typo>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: "row",
    gap: spacingX._10,
  },
  item: {
    padding: spacingX._10,
    borderRadius: radius._12,
    justifyContent: "center",
    alignItems: "center",
    width: verticalScale(70),
    height: verticalScale(70),
  },
});

import { colors } from "@/constants/theme";

/**
 * Returns dynamic colors based on the current theme.
 * @param colorScheme "light" | "dark" | null
 */
export const getThemedColors = (colorScheme: string | null) => {
  const isDark = colorScheme === "dark";

  return {
    isDark,

    // Backgrounds
    background: isDark ? colors.darkBackground : colors.lightBackground,
    surface: isDark ? colors.neutral800 : colors.white,
    card: isDark ? colors.neutral800 : colors.neutral100,

    // Text
    text: isDark ? colors.white : colors.text,
    textSecondary: isDark ? colors.neutral400 : colors.textLight,

    // Borders
    border: isDark ? colors.neutral700 : colors.neutral300,

    // Buttons
    buttonBackground: isDark ? colors.primaryDark : colors.primary,
    buttonText: colors.white,

    // Icons
    icon: isDark ? colors.neutral300 : colors.neutral600,

    // Inputs
    inputBackground: isDark ? colors.neutral800 : colors.neutral100,
    inputText: isDark ? colors.white : colors.text,
    placeholder: isDark ? colors.neutral500 : colors.neutral400,
  };
};


import React from "react";
import { useRouter } from "expo-router";
import { Image, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/contexts/themeContext";
import { colors } from "@/constants/theme";

const SplashScreen = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const backgroundColor =
    theme === "dark" ? colors.darkBackground : colors.lightBackground;

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Image
        style={styles.logo}
        resizeMode="contain"
        source={require("../assets/images/splashImage.png")}
      />
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  logo: {
    height: "20%",
    aspectRatio: 1,
  },
});


import { View, StyleSheet, TouchableOpacity } from "react-native";
import React from "react";
import { useRouter } from "expo-router";
import ScreenWrapper from "@/components/ScreenWrapper";
import { StatusBar } from "expo-status-bar";
import { verticalScale, scale } from "@/utils/styling";
import { colors, spacingX, spacingY } from "@/constants/theme";
import Typo from "@/components/Typo";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import Button from "@/components/Button";
import { useTheme } from "@/contexts/themeContext";

const WelcomePage = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <ScreenWrapper style={{ backgroundColor: isDark ? colors.neutral900 : colors.neutral100 }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={styles.container}>
        <View>
          <TouchableOpacity onPress={() => router.push("/(auth)/login")} style={styles.loginButton}>
            <Typo fontWeight="500" color={isDark ? colors.white : colors.neutral900}>Sign in</Typo>
          </TouchableOpacity>

          <Animated.Image
            entering={FadeIn.duration(500)}
            source={require("../../assets/images/welcome.png")}
            style={styles.welcomeImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.footer}>
          <Animated.View entering={FadeInDown.duration(1000).springify().damping(12)} style={{ alignItems: "center" }}>
            <Typo size={30} fontWeight="800" color={isDark ? colors.white : colors.neutral900}>Always take control</Typo>
            <Typo size={30} fontWeight="800" color={isDark ? colors.white : colors.neutral900}>of your finances</Typo>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(1000).delay(100).springify().damping(12)} style={{ alignItems: "center", gap: 2 }}>
            <Typo size={17} color={isDark ? colors.neutral400 : colors.neutral700}>Finances must be arranged to set a better</Typo>
            <Typo size={17} color={isDark ? colors.neutral400 : colors.neutral700}>lifestyle in future</Typo>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(1000).delay(200).springify().damping(12)} style={styles.buttonContainer}>
            <Button onPress={() => router.push("/(auth)/register")}>
              <Typo size={22} color={isDark ? colors.neutral900 : colors.neutral100} fontWeight="600">Get Started</Typo>
            </Button>
          </Animated.View>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default WelcomePage;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", paddingTop: spacingY._7 },
  welcomeImage: { width: "100%", height: verticalScale(300), alignSelf: "center", marginTop: verticalScale(100) },
  loginButton: { alignSelf: "flex-end", marginRight: spacingX._20 },
  footer: { alignItems: "center", paddingTop: verticalScale(30), paddingBottom: verticalScale(45), gap: spacingY._20 },
  buttonContainer: { width: "100%", paddingHorizontal: spacingX._25 },
});


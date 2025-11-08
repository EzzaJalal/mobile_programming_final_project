import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import React, { useRef, useState } from "react";
import ScreenWrapper from "../../components/ScreenWrapper";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import BackButton from "@/components/BackButton";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { verticalScale } from "@/utils/styling";
import { spacingX, spacingY, colors } from "@/constants/theme";
import Typo from "@/components/Typo";
import * as Icons from "phosphor-react-native";
import { useAuth } from "@/contexts/authContext";
import { useTheme } from "@/contexts/themeContext";

const SignUp = () => {
  const router = useRouter();
  const emailRef = useRef("");
  const passwordRef = useRef("");
  const nameRef = useRef("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const onSubmit = async () => {
    if (!emailRef.current || !passwordRef.current || !nameRef.current) {
      Alert.alert("Register", "please fill all the fields!");
      return;
    }

    setLoading(true);
    const res = await register(emailRef.current, passwordRef.current, nameRef.current);
    setLoading(false);
    if (!res.success) Alert.alert("Register", res.msg);
  };

  return (
    <ScreenWrapper style={{ backgroundColor: isDark ? colors.neutral900 : colors.neutral100 }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={styles.container}>
        <BackButton iconSize={28} />

        {/* welcome */}
        <View style={{ gap: 5, marginTop: spacingY._20 }}>
          <Typo size={30} fontWeight="800" color={isDark ? colors.white : colors.neutral900}>Let's</Typo>
          <Typo size={30} fontWeight="800" color={isDark ? colors.white : colors.neutral900}>Get Started</Typo>
        </View>

        {/* form */}
        <View style={styles.form}>
          <Typo size={16} color={isDark ? colors.neutral400 : colors.neutral700}>
            Create an account to track your expenses
          </Typo>

          <Input
            icon={<Icons.User size={verticalScale(26)} color={isDark ? colors.neutral400 : colors.neutral500} weight="fill" />}
            placeholder="Enter your name"
            placeholderTextColor={isDark ? colors.neutral500 : colors.neutral400}
            onChangeText={(value) => (nameRef.current = value)}
          />

          <Input
            icon={<Icons.At size={verticalScale(26)} color={isDark ? colors.neutral400 : colors.neutral500} weight="fill" />}
            placeholder="Enter your email"
            placeholderTextColor={isDark ? colors.neutral500 : colors.neutral400}
            onChangeText={(value) => (emailRef.current = value)}
          />

          <Input
            icon={<Icons.Lock size={verticalScale(26)} color={isDark ? colors.neutral400 : colors.neutral500} weight="fill" />}
            placeholder="Enter your password"
            secureTextEntry
            placeholderTextColor={isDark ? colors.neutral500 : colors.neutral400}
            onChangeText={(value) => (passwordRef.current = value)}
          />

          <Button loading={loading} onPress={onSubmit}>
            <Typo fontWeight="700" color={isDark ? colors.black : colors.white} size={21}>Sign Up</Typo>
          </Button>
        </View>

        {/* footer */}
        <View style={styles.footer}>
          <Typo size={15} color={isDark ? colors.neutral400 : colors.neutral900}>Already have an account?</Typo>
          <Pressable onPress={() => router.navigate("/(auth)/login")}>
            <Typo size={15} fontWeight="700" color={colors.primary}>Login</Typo>
          </Pressable>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default SignUp;

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacingY._30, paddingHorizontal: spacingX._20 },
  form: { gap: spacingY._20 },
  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 },
});

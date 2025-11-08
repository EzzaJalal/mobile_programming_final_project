import React from "react";
import { View, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import Typo from "./Typo";
import { useTheme } from "@/contexts/themeContext";
import { colors, spacingY, spacingX, radius } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import useFetchData from "@/hooks/useFetchData";
import { WalletType } from "@/types";
import { orderBy, where } from "firebase/firestore";
import { Image } from "expo-image";
import { verticalScale } from "@/utils/styling";

export default function WalletSelect({ value, onChange }: { value: string; onChange: (val: string) => void; }) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { data: wallets } = useFetchData<WalletType>(
    "wallets",
    [where("uid", "==", user?.uid), orderBy("created", "desc")]
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacingY._10 }}>
      <View style={styles.list}>
        {wallets?.map((w) => (
          <TouchableOpacity
            key={w.id}
            onPress={() => onChange(w.id!)}
            style={[
              styles.item,
              {
                borderColor: value === w.id ? colors.primary : (isDark ? colors.neutral700 : colors.neutral300)
              }
            ]}
          >
            <Image
              source={w.image}
              style={{ width: verticalScale(35), height: verticalScale(35), borderRadius: radius._10 }}
            />
            <Typo size={13} color={isDark ? colors.white : colors.neutral900}>
              {w.name}
            </Typo>
          </TouchableOpacity>
        ))}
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
    padding: spacingX._12,
    borderRadius: radius._12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    width: verticalScale(80),
  },
});

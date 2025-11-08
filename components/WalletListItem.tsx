import { StyleSheet, TouchableOpacity, View } from "react-native";
import React from "react";
import { WalletType } from "@/types";
import { Image } from "expo-image";
import { verticalScale } from "@/utils/styling";
import { colors, radius, spacingX } from "@/constants/theme";
import Typo from "./Typo";
import * as Icons from "phosphor-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "@/contexts/themeContext";

const WalletListItem = ({ item, index, router }: { item: WalletType; index: number; router: any }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const handleOpen = () => {
    router.push({
      pathname: "/(modals)/walletModal",
      params: { id: item?.id, name: item?.name, image: item?.image },
    });
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify().damping(13)}>
      <TouchableOpacity style={styles.container} onPress={handleOpen}>
        <View style={[styles.imageContainer, { borderColor: isDark ? colors.neutral600 : colors.neutral300 }]}>
          <Image style={{ flex: 1 }} source={item.image} contentFit="cover" transition={100} />
        </View>

        <View style={styles.nameContainer}>
          <Typo size={16} color={isDark ? colors.white : colors.neutral900}>{item.name}</Typo>
          <Typo size={14} color={isDark ? colors.neutral400 : colors.neutral700}>
            ${item?.amount?.toFixed(2) || 0}
          </Typo>
        </View>

        <Icons.CaretRight size={verticalScale(20)} weight="bold" color={isDark ? colors.white : colors.neutral900} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default WalletListItem;

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", marginBottom: verticalScale(17) },
  imageContainer: { height: verticalScale(45), width: verticalScale(45), borderWidth: 1, borderRadius: radius._12, borderCurve: "continuous", overflow: "hidden" },
  nameContainer: { flex: 1, gap: 2, marginLeft: spacingX._10 },
});

import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useMemo } from "react";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { scale, verticalScale } from "@/utils/styling";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import * as Icons from "phosphor-react-native";
import { useRouter } from "expo-router";
import useFetchData from "@/hooks/useFetchData";
import { WalletType } from "@/types";
import { orderBy, where } from "firebase/firestore";
import { useAuth } from "@/contexts/authContext";
import Loading from "@/components/Loading";
import WalletListItem from "@/components/WalletListItem";
import { useCurrencyConverter } from "@/hooks/useCurrencyConverter";
import { useCurrency } from "@/contexts/currencyContext";
import { useTheme } from "@/contexts/themeContext"; // ✅ Added theme

const Wallet = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { currency: selectedCurrency } = useCurrency();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { data: wallets, loading } = useFetchData<WalletType>(
    "wallets",
    [where("uid", "==", user?.uid), orderBy("created", "desc")]
  );

  const totalBalance = useMemo(() => {
    return wallets?.reduce((sum, w) => sum + (w.amount || 0), 0) || 0;
  }, [wallets]);

  const { converted, loading: converting } = useCurrencyConverter(
    totalBalance,
    "USD",
    selectedCurrency
  );

  return (
    <ScreenWrapper
      style={{
        backgroundColor: isDark ? colors.darkBackground : colors.lightBackground,
      }}
    >
      <View style={styles.container}>
        {/* Balance View */}
        <View
          style={[
            styles.balanceView,
            {
              backgroundColor: isDark ? colors.neutral900 : colors.neutral100,
            },
          ]}
        >
          <View style={{ alignItems: "center" }}>
            <Typo size={45} fontWeight={"500"} color={isDark ? colors.white : colors.black}>
              ${totalBalance.toFixed(2)}
            </Typo>

            {converting ? (
              <Typo size={16} color={colors.neutral300}>
                Converting...
              </Typo>
            ) : (
              <Typo size={16} color={colors.neutral300}>
                ≈ {selectedCurrency} {converted.toFixed(2)}
              </Typo>
            )}

            <Typo size={16} color={colors.neutral300}>
              Total balance
            </Typo>
          </View>
        </View>

        {/* Wallets */}
        <View
          style={[
            styles.wallets,
            {
              backgroundColor: isDark ? colors.neutral800 : colors.neutral100,
            },
          ]}
        >
          <View style={styles.flexRow}>
            <Typo size={20} fontWeight={"500"} color={isDark ? colors.white : colors.black}>
              My Wallets
            </Typo>
            <TouchableOpacity
              onPress={() => router.push("/(modals)/walletModal")}
            >
              <Icons.PlusCircle
                weight="fill"
                color={colors.primary}
                size={verticalScale(33)}
              />
            </TouchableOpacity>
          </View>

          {loading && <Loading />}
          <FlatList
            data={wallets}
            renderItem={({ item, index }) => (
              <WalletListItem item={item} router={router} index={index} />
            )}
            contentContainerStyle={styles.listStyle}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Wallet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
  },
  balanceView: {
    height: verticalScale(160),
    justifyContent: "center",
    alignItems: "center",
  },
  flexRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacingY._10,
  },
  wallets: {
    flex: 1,
    borderTopRightRadius: radius._30,
    borderTopLeftRadius: radius._30,
    padding: spacingX._20,
    paddingTop: spacingX._25,
  },
  listStyle: {
    paddingVertical: spacingY._25,
    paddingTop: spacingY._15,
  },
});

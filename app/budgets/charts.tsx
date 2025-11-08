import React, { useEffect, useMemo, useState } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { listenBudgets } from "@/services/budgetService";
import { useAuth } from "@/contexts/authContext";
import { spacingX, spacingY, colors } from "@/constants/theme";
import { useTheme } from "@/contexts/themeContext";
import { BarChart } from "react-native-gifted-charts";
import useFetchData from "@/hooks/useFetchData";
import { WalletType } from "@/types";
import { where, orderBy } from "firebase/firestore";
import { scale, verticalScale } from "@/utils/styling";
import * as Icons from "phosphor-react-native";
import { useRouter } from "expo-router";
import { getThemedColors } from "@/utils/themeUtils";
import { formatBudgetChartData } from "@/utils/budgetChartUtils";

export default function BudgetsCharts() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const themed = getThemedColors(theme);
  const router = useRouter();

  const textColor = themed.text;
  const primaryColor = colors.primary;

  const [budgets, setBudgets] = useState<any[]>([]);
  const { data: wallets } = useFetchData<WalletType>(
    "wallets",
    [where("uid", "==", user?.uid), orderBy("created", "desc")]
  );

  useEffect(() => {
    if (!user?.uid) return;
    const unsub = listenBudgets(user.uid, (data) => setBudgets(data));
    return unsub;
  }, [user]);

  const categoryAgg = useMemo(() => {
    const map: Record<string, number> = {};
    budgets.forEach((b) => {
      map[b.category] = (map[b.category] || 0) + Number(b.budget || 0);
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [budgets]);

  const walletAgg = useMemo(() => {
    const map: Record<string, number> = {};
    budgets.forEach((b) => {
      map[b.walletId] = (map[b.walletId] || 0) + Number(b.budget || 0);
    });

    return Object.entries(map).map(([walletId, value]) => {
      const w = wallets?.find((x) => x.id === walletId);
      return { label: w?.name || "Unknown Wallet", value };
    });
  }, [budgets, wallets]);

  const categoryData = formatBudgetChartData(categoryAgg, primaryColor);
  const walletData = formatBudgetChartData(walletAgg, primaryColor);

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <View>
          <Typo size={22} fontWeight="700" color={textColor}>Budgets Charts</Typo>
          <Typo size={13} style={{ opacity: 0.7 }} color={textColor}>
            Category and Wallet wise budgets
          </Typo>
        </View>

        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
          <Icons.CaretLeft size={verticalScale(24)} color={textColor} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacingX._20, paddingBottom: spacingY._30 }}
        showsVerticalScrollIndicator={false}
      >

        {/* CATEGORY CHART */}
        <View style={[styles.section, { backgroundColor: themed.card, borderColor: themed.border }]}>
          <Typo size={16} fontWeight="600" style={styles.sectionTitle} color={textColor}>
            By Category
          </Typo>

          {categoryData.length === 0 ? (
            <Typo color={themed.textSecondary}>No data</Typo>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={categoryData}
                barWidth={scale(22)}
                spacing={scale(26)}
                roundedTop
                hideRules
                xAxisThickness={0}
                yAxisThickness={0}
                xAxisLabelTextStyle={{
                  color: textColor,
                  fontSize: verticalScale(11),
                  textAlign: "center",
                  marginTop: verticalScale(20), // pushes label down
                  marginRight: scale(45)
                }}
                xAxisLabelsHeight={verticalScale(36)} // increased from 26
                noOfSections={3}
                isAnimated
                showValuesAsTopLabel
              />
            </ScrollView>
          )}
        </View>

        {/* WALLET CHART */}
        <View style={[styles.section, { backgroundColor: themed.card, borderColor: themed.border }]}>
          <Typo size={16} fontWeight="600" style={styles.sectionTitle} color={textColor}>
            By Wallet
          </Typo>

          {walletData.length === 0 ? (
            <Typo color={themed.textSecondary}>No data</Typo>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={walletData}
                barWidth={scale(22)}
                spacing={scale(26)}
                roundedTop
                hideRules
                xAxisThickness={0}
                yAxisThickness={0}
                xAxisLabelTextStyle={{
                  color: textColor,
                  fontSize: verticalScale(11),
                  textAlign: "center",
                  marginTop: verticalScale(20),
                  marginRight: scale(45)
                }}
                xAxisLabelsHeight={verticalScale(36)}
                noOfSections={3}
                isAnimated
                showValuesAsTopLabel
              />
            </ScrollView>
          )}
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacingX._20,
    paddingVertical: spacingY._15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  section: {
    marginTop: spacingY._10,
    padding: spacingY._25,
    borderRadius: scale(12),
    borderWidth: 1,
  },
  sectionTitle: {
    marginBottom: spacingY._20,
  },
});



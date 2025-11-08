import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState, useMemo } from "react";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { BarChart, PieChart } from "react-native-gifted-charts";
import { colors, radius, spacingY } from "@/constants/theme";
import Loading from "@/components/Loading";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { scale, verticalScale } from "@/utils/styling";
import Header from "@/components/Header";
import { useAuth } from "@/contexts/authContext";
import {
  fetchMonthlyStats,
  fetchWeeklyStats,
  fetchYearlyStats,
} from "@/services/transactionService";
import TransactionList from "@/components/TransactionList";
import { useCurrencyConverter } from "@/hooks/useCurrencyConverter";
import { useCurrency } from "@/contexts/currencyContext";
import { useTheme } from "@/contexts/themeContext";
import useFetchData from "@/hooks/useFetchData";
import { WalletType } from "@/types";
import { orderBy, where } from "firebase/firestore";

const { width: screenWidth } = Dimensions.get("window");

const Analytics = () => {
  const [chartLoading, setChartLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [chartData, setChartData] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [chartType, setChartType] = useState<"bar" | "pie">("bar");

  const { user } = useAuth();
  const { currency: selectedCurrency } = useCurrency();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // ✅ Fetch wallets same as Wallet.tsx
  const { data: wallets } = useFetchData<WalletType>(
    "wallets",
    [where("uid", "==", user?.uid), orderBy("created", "desc")]
  );

  // ✅ Calculate totalBalance same as Wallet.tsx
  const totalBalance = useMemo(() => {
    return wallets?.reduce((sum, w) => sum + (w.amount || 0), 0) || 0;
  }, [wallets]);

  // ✅ Convert using totalBalance to match wallet screen exactly
  const { converted, loading } = useCurrencyConverter(
    totalBalance,
    "USD",
    selectedCurrency
  );

  useEffect(() => {
    if (activeIndex === 0) getWeeklyStats();
    if (activeIndex === 1) getMonthlyStats();
    if (activeIndex === 2) getYearlyStats();
  }, [activeIndex]);

  const getWeeklyStats = async () => {
    setChartLoading(true);
    const res = await fetchWeeklyStats(user?.uid as string);
    setChartLoading(false);
    if (res.success) {
      setChartData(res.data.stats);
      setTransactions(res.data.transactions);
    } else Alert.alert("Error", res.msg);
  };

  const getMonthlyStats = async () => {
    setChartLoading(true);
    const res = await fetchMonthlyStats(user?.uid as string);
    setChartLoading(false);
    if (res.success) {
      setChartData(res.data.stats);
      setTransactions(res.data.transactions);
    } else Alert.alert("Error", res.msg);
  };

  const getYearlyStats = async () => {
    setChartLoading(true);
    const res = await fetchYearlyStats(user?.uid as string);
    setChartLoading(false);
    if (res.success) {
      setChartData(res.data.stats);
      setTransactions(res.data.transactions);
    } else Alert.alert("Error", res.msg);
  };

  const pieData = chartData.map((item) => ({
    value: item.value,
    text: item.label || item.labelText || "",
    color: item.frontColor || colors.primary,
  }));

  return (
    <ScreenWrapper>
      <View
        style={{
          flex: 1,
          backgroundColor: isDark ? colors.darkBackground : colors.lightBackground,
        }}
      >
        <View style={styles.header}>
          <Header title="Statistics" />
        </View>

        <ScrollView
          contentContainerStyle={{
            gap: spacingY._20,
            paddingTop: spacingY._5,
            paddingBottom: verticalScale(100),
          }}
          showsVerticalScrollIndicator={false}
        >
          <SegmentedControl
            values={["Weekly", "Monthly", "Yearly"]}
            selectedIndex={activeIndex}
            tintColor={isDark ? colors.neutral200 : colors.neutral800}
            backgroundColor={isDark ? colors.neutral800 : colors.neutral200}
            appearance={isDark ? "dark" : "light"}
            activeFontStyle={{
              ...styles.segmentFontStyle,
              color: isDark ? colors.black : colors.white,
            }}
            fontStyle={{
              ...styles.segmentFontStyle,
              color: isDark ? colors.white : colors.black,
            }}
            style={styles.segmentStyle}
            onChange={(event) =>
              setActiveIndex(event.nativeEvent.selectedSegmentIndex)
            }
          />

          {/* ✅ Now matches Wallet screen conversion */}
          <Typo
            size={14}
            color={isDark ? colors.neutral300 : colors.neutral600}
            style={{ textAlign: "center", marginTop: spacingY._10 }}
          >
            {loading
              ? "Converting..."
              : `≈ ${selectedCurrency} ${converted.toFixed(2)}`}
          </Typo>

          {/* Placeholder for default currency */}
          <Typo
            size={12}
            color={isDark ? colors.neutral400 : colors.neutral500}
            style={{ textAlign: "center", marginBottom: spacingY._5 }}
          >
            {`Using default currency,\n but conversion is shown in your selected currency`}
          </Typo>


          <View style={{ flexDirection: "row", justifyContent: "center", marginVertical: spacingY._10, gap: 10 }}>
            {["bar", "pie"].map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setChartType(type as "bar" | "pie")}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 14,
                  borderRadius: 10,
                  backgroundColor:
                    chartType === type
                      ? colors.primary
                      : isDark
                      ? colors.neutral800
                      : colors.neutral200,
                }}
              >
                <Typo
                  size={14}
                  color={
                    chartType === type
                      ? colors.black
                      : isDark
                      ? colors.white
                      : colors.black
                  }
                >
                  {type === "bar" ? "Bar Chart" : "Pie Chart"}
                </Typo>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.chartContainer}>
            {chartData.length > 0 ? (
              chartType === "bar" ? (
                <BarChart
                  data={chartData}
                  barWidth={scale(12)}
                  spacing={[1, 2].includes(activeIndex) ? scale(25) : scale(16)}
                  roundedTop
                  roundedBottom
                  hideRules
                  yAxisLabelPrefix="$"
                  xAxisThickness={0}
                  yAxisThickness={0}
                  yAxisLabelWidth={
                    [1, 2].includes(activeIndex) ? scale(38) : scale(35)
                  }
                  yAxisTextStyle={{
                    color: isDark ? colors.neutral300 : colors.neutral600,
                  }}
                  xAxisLabelTextStyle={{
                    color: isDark ? colors.neutral300 : colors.neutral600,
                    fontSize: verticalScale(12),
                  }}
                  noOfSections={3}
                  minHeight={5}
                />
              ) : (
                <PieChart
                  data={pieData}
                  radius={screenWidth * 0.32}
                  textColor={isDark ? colors.white : colors.black}
                  textSize={12}
                  innerRadius={screenWidth * 0.12}
                  showText
                  showTextBackground
                  textBackgroundRadius={18}
                  focusOnPress
                />
              )
            ) : (
              <View
                style={[
                  styles.noChart,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.05)",
                  },
                ]}
              />
            )}

            {chartLoading && (
              <View style={styles.chartLoadingContainer}>
                <Loading color="white" />
              </View>
            )}
          </View>

          <TransactionList
            title="Transactions"
            emptyListMessage="No transactions found"
            data={transactions}
          />
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default Analytics;

const styles = StyleSheet.create({
  chartContainer: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  chartLoadingContainer: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: radius._12,
    backgroundColor: "rgba(0,0,0, 0.6)",
  },
  noChart: {
    height: verticalScale(210),
    borderRadius: radius._12,
  },
  segmentStyle: {
    height: scale(37),
  },
  segmentFontStyle: {
    fontSize: verticalScale(13),
    fontWeight: "bold",
  },
  header: {},
});










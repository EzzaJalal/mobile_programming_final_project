import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { colors, spacingX, spacingY } from "@/constants/theme";
import * as Icons from "phosphor-react-native";
import { verticalScale } from "@/utils/styling";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import HomeCard from "@/components/HomeCard";
import Button from "@/components/Button";
import TransactionList from "@/components/TransactionList";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "@/config/firebase";
import useFetchData from "@/hooks/useFetchData";
import { TransactionType } from "@/types";
import { orderBy, where, limit } from "firebase/firestore";
import { useTheme } from "@/contexts/themeContext";

const Home = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const constraints = [
    where("uid", "==", user?.uid),
    orderBy("date", "desc"),
    limit(30),
  ];

  const {
    data: recentTransactions,
    loading: transactionsLoading,
  } = useFetchData<TransactionType>("transactions", constraints);

  const logout = async () => await signOut(auth);

  const backgroundColor = isDark ? colors.darkBackground : colors.lightBackground;
  const textColor = isDark ? colors.white : colors.neutral900;

  return (
    <ScreenWrapper style={{ backgroundColor }}>
      <View style={[styles.container]}>
        <View style={styles.header}>
          <View style={{ gap: 4 }}>
            <Typo size={16} color={isDark ? colors.neutral400 : colors.neutral500}>
              Hello,
            </Typo>
            <Typo fontWeight={"500"} size={20} color={textColor}>
              {user?.name || " "}
            </Typo>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(modals)/searchModal")}
            style={[
              styles.searchIcon,
              { backgroundColor: isDark ? colors.neutral700 : colors.neutral200 },
            ]}
          >
            <Icons.MagnifyingGlass
              size={verticalScale(22)}
              color={isDark ? colors.neutral200 : colors.black}
              weight="bold"
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollViewStyle}
          showsVerticalScrollIndicator={false}
        >
          <HomeCard />
          <TransactionList
            title={"Recent Transactions"}
            loading={transactionsLoading}
            data={recentTransactions}
            emptyListMessage="No Transactions added yet!"
          />
        </ScrollView>

        <Button
          onPress={() => router.push("/(modals)/transactionModal")}
          style={styles.floatingButton}
        >
          <Icons.Plus
            color={colors.black}
            weight="bold"
            size={verticalScale(24)}
          />
        </Button>
      </View>
    </ScreenWrapper>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacingX._20,
    marginTop: verticalScale(8),
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacingY._10,
  },
  searchIcon: {
    padding: spacingX._10,
    borderRadius: 50,
  },
  floatingButton: {
    height: verticalScale(50),
    width: verticalScale(50),
    borderRadius: 100,
    position: "absolute",
    bottom: verticalScale(30),
    right: verticalScale(30),
  },
  scrollViewStyle: {
    marginTop: spacingY._10,
    paddingBottom: verticalScale(100),
    gap: spacingY._25,
  },
});

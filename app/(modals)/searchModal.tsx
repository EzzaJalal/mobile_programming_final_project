import {
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import React, { useState } from "react";
import ScreenWrapper from "@/components/ScreenWrapper";
import Header from "@/components/Header";
import Input from "@/components/Input";
import BackButton from "@/components/BackButton";
import { colors, spacingY } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import { useTheme } from "@/contexts/themeContext";
import useFetchData from "@/hooks/useFetchData";
import { TransactionType } from "@/types";
import { where, orderBy } from "firebase/firestore";
import TransactionList from "@/components/TransactionList";

const SearchModal = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [search, setSearch] = useState("");

  const constraints = [where("uid", "==", user?.uid), orderBy("date", "desc")];
  const { data: allTransactions, loading: transactionsLoading } =
    useFetchData<TransactionType>("transactions", constraints);

  const filteredTransactions = allTransactions.filter((item) => {
    if (search.length > 1) {
      return (
        item?.category?.toLowerCase()?.includes(search?.toLowerCase()) ||
        item?.type?.toLowerCase()?.includes(search?.toLowerCase()) ||
        item?.description?.toLowerCase()?.includes(search?.toLowerCase())
      );
    }
    return true;
  });

  return (
    <ScreenWrapper style={{ backgroundColor: isDark ? colors.darkBackground : colors.lightBackground }}>
      <View style={[styles.container, { backgroundColor: isDark ? colors.darkBackground : colors.lightBackground }]}>
        <Header title="Search" leftIcon={<BackButton />} style={{ marginBottom: spacingY._10 }} />

        <ScrollView contentContainerStyle={styles.form}>
          <Input
            placeholder="shoes..."
            value={search}
            placeholderTextColor={isDark ? colors.neutral500 : colors.neutral400}
            containerStyle={{ backgroundColor: isDark ? colors.neutral800 : colors.neutral200 }}
            onChangeText={setSearch}
          />

          <TransactionList
            loading={transactionsLoading}
            data={filteredTransactions}
            emptyListMessage="No transactions match your search keywords"
          />
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default SearchModal;

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacingY._20 },
  form: {
    gap: spacingY._15,
    paddingVertical: spacingY._15,
    paddingBottom: spacingY._40,
  },
});

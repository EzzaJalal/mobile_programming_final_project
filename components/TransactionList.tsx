import { StyleSheet, TouchableOpacity, View } from "react-native";
import React from "react";
import Typo from "./Typo";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { TransactionItemProps, TransactionListType, TransactionType } from "@/types";
import * as Icons from "phosphor-react-native";
import { expenseCategories, incomeCategory } from "@/constants/data";
import { verticalScale } from "@/utils/styling";
import Loading from "./Loading";
import { Timestamp } from "firebase/firestore";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { FlashList } from "@shopify/flash-list";
import { useTheme } from "@/contexts/themeContext";

const TransactionList = ({ data, title, loading, emptyListMessage }: TransactionListType) => {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const handleClick = (item: TransactionType) => {
    router.push({
      pathname: "/(modals)/transactionModal",
      params: {
        id: item.id,
        type: item.type,
        amount: item.amount.toString(),
        category: item.category,
        date: (item.date as Timestamp)?.toDate()?.toISOString(),
        description: item.description,
        image: item?.image,
        uid: item.uid,
        walletId: item.walletId,
      },
    });
  };

  return (
    <View style={styles.container}>
      {title && <Typo fontWeight="500" size={20}>{title}</Typo>}

      <View style={styles.list}>
        <FlashList
          data={data}
          renderItem={({ item, index }) => <TransactionItem handleClick={handleClick} item={item} index={index} />}
          // removed estimatedItemSize
        />
      </View>

      {!loading && data.length === 0 && (
        <Typo size={15} color={isDark ? colors.neutral400 : colors.neutral500} style={{ textAlign: "center", marginTop: spacingY._15 }}>
          {emptyListMessage}
        </Typo>
      )}

      {loading && (
        <View style={{ top: verticalScale(100) }}>
          <Loading />
        </View>
      )}
    </View>
  );
};

const TransactionItem = ({ item, index, handleClick }: TransactionItemProps) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  let category = item?.type === "income" ? incomeCategory : expenseCategories[item.category!];
  const IconComponent = category.icon;
  let date = (item?.date as Timestamp)?.toDate()?.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify().damping(14)}>
      <TouchableOpacity style={[styles.row, { backgroundColor: isDark ? colors.neutral800 : colors.neutral100 }]} onPress={() => handleClick(item)}>
        <View style={[styles.icon, { backgroundColor: category.bgColor }]}>
          {IconComponent && <IconComponent size={verticalScale(25)} weight="fill" color={isDark ? colors.white : colors.neutral900} />}
        </View>

        <View style={styles.categoryDes}>
          <Typo size={17} color={isDark ? colors.white : colors.neutral900}>{category.label}</Typo>
          <Typo size={12} color={isDark ? colors.neutral400 : colors.neutral500} textProps={{ numberOfLines: 1 }}>{item?.description}</Typo>
        </View>

        <View style={styles.amountDate}>
          <Typo fontWeight="500" color={item?.type === "income" ? colors.primary : colors.rose}>
            {`${item?.type === "income" ? "+ $" : "- $"}${item?.amount}`}
          </Typo>
          <Typo size={13} color={isDark ? colors.neutral400 : colors.neutral500}>{date}</Typo>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default TransactionList;

const styles = StyleSheet.create({
  container: { gap: spacingY._17 },
  list: { minHeight: 3 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacingX._12,
    marginBottom: spacingY._12,
    padding: spacingY._10,
    paddingHorizontal: spacingY._10,
    borderRadius: radius._17,
  },
  icon: {
    height: verticalScale(44),
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius._12,
    borderCurve: "continuous",
  },
  categoryDes: { flex: 1, gap: 2.5 },
  amountDate: { alignItems: "flex-end", gap: 3 },
});

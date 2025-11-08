// app/(tabs)/budgets.tsx
import React, { useEffect, useState } from "react";
import { View, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import Typo from "@/components/Typo";
import ScreenWrapper from "@/components/ScreenWrapper";
import { useAuth } from "@/contexts/authContext";
import { listenBudgets } from "@/services/budgetService";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { BudgetItem } from "@/types";
import { useRouter } from "expo-router";
import * as Icons from "phosphor-react-native";
import { verticalScale } from "@/utils/styling";
import { useTheme } from "@/contexts/themeContext";
import BudgetCard from "@/components/BudgetCard";

export default function BudgetsScreen() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    if (!user?.uid) return;
    const unsubscribe = listenBudgets(user.uid, (data) => setBudgets(data));
    return unsubscribe;
  }, [user]);

  const onDeleted = () => {
    // Real-time listener automatically updates, but hook exists for future usage.
  };

  return (
    <ScreenWrapper>
      {/* Header with subtitle + chart + add */}
      <View style={styles.headerRow}>
        <View>
          <Typo size={22} fontWeight="700">Budgets</Typo>
          <Typo size={13} style={{ opacity: 0.7 }}>
            Track and control your spending
          </Typo>
        </View>

        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          {/* Chart Screen Button */}
          <TouchableOpacity
            onPress={() => router.push("/budgets/charts")}
            style={{ padding: 8 }}
          >
            <Icons.ChartBar
              size={verticalScale(24)}
              color={isDark ? colors.white : colors.neutral900}
            />
          </TouchableOpacity>

          {/* Open Budget Modal */}
          <TouchableOpacity
            onPress={() => router.push("/(modals)/budgetModal")}
            style={{ padding: 8 }}
          >
            <Icons.PlusCircle
              size={verticalScale(30)}
              color={colors.primary}
              weight="fill"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Budget List */}
      <FlatList
        data={budgets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: spacingX._20,
          paddingBottom: 140,
          paddingTop: spacingY._10,
        }}
        ListEmptyComponent={
          <Typo style={{ marginTop: spacingY._40, textAlign: "center", opacity: 0.6 }}>
            No budgets yet. Create one from the + button.
          </Typo>
        }
        renderItem={({ item }) => (
          <BudgetCard item={item} onDeleted={onDeleted} />
        )}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    paddingHorizontal: spacingX._20,
    paddingVertical: spacingY._20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});


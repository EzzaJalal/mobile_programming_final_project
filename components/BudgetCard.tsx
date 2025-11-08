// components/BudgetCard.tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import Typo from "./Typo";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { verticalScale } from "@/utils/styling";
import * as Icons from "phosphor-react-native";
import { useTheme } from "@/contexts/themeContext";
import { deleteBudget } from "@/services/budgetService";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "expo-router";

// Firestore imports for realtime transaction listening
import { collection, query, where, onSnapshot, Timestamp } from "firebase/firestore";
import { firestore } from "@/config/firebase";

type Props = {
  item: any; // BudgetItem
  onDeleted?: () => void;
};

export default function BudgetCard({ item, onDeleted }: Props) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [spent, setSpent] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    let mounted = true;

    // ensure startDate/endDate are Date objects
    const start = item.startDate?.toDate ? item.startDate.toDate() : new Date(item.startDate);
    const end = item.endDate?.toDate ? item.endDate.toDate() : new Date(item.endDate);

    // Build Firestore query with date bounds so Firestore does the filtering
    const txRef = collection(firestore, "transactions");
    const q = query(
      txRef,
      where("uid", "==", item.uid || user?.uid),
      where("category", "==", item.category),
      where("walletId", "==", item.walletId),
      where("date", ">=", Timestamp.fromDate(start)),
      where("date", "<=", Timestamp.fromDate(end))
    );

    // realtime listener — updates spent whenever matching transactions change
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (!mounted) return;
        let total = 0;
        snapshot.forEach((d) => {
          const t: any = d.data();
          if (t.type === "expense") {
            total += Number(t.amount || 0);
          }
        });
        setSpent(total);
        setLoading(false);
      },
      (err) => {
        console.error("BudgetCard transaction listener error:", err);
        if (mounted) {
          setSpent(0);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      unsub();
    };
  }, [item.id, item.category, item.walletId, item.startDate, item.endDate, user?.uid]);

  const percent = spent === null ? 0 : Math.min(100, (spent / Number(item.budget || 1)) * 100);
  const exceeded = spent !== null && spent > Number(item.budget || 0);

  const confirmDelete = () => {
    Alert.alert("Delete Budget", "Are you sure you want to delete this budget?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: handleDelete },
    ]);
  };
  
  const handleDelete = async () => {
    const res = await deleteBudget(item.id);
    if (res.success) {
      Alert.alert("Success", "Budget deleted successfully!");
      if (onDeleted) onDeleted();
    } else {
      Alert.alert("Error", res.msg || "Failed to delete budget");
    }
  };

  const handleEdit = () => {
    router.push({
      pathname: "/(modals)/budgetModal",
      params: {
        id: item.id,
        title: item.title,
        budget: String(item.budget),
        category: item.category,
        walletId: item.walletId,
        note: item.note || "",
        startDate: item.startDate?.toDate?.()?.toISOString?.() || new Date(item.startDate).toISOString(),
        endDate: item.endDate?.toDate?.()?.toISOString?.() || new Date(item.endDate).toISOString(),
      },
    });
  };

  return (
    <View style={[
      styles.card,
      {
        backgroundColor: isDark ? colors.neutral800 : colors.neutral100,
        borderColor: isDark ? colors.neutral700 : colors.neutral300
      }
    ]}>
      <View style={styles.rowTop}>
        <Typo size={16} fontWeight="600">{item.title}</Typo>

        <View style={{ flexDirection: "row", gap: spacingX._10, alignItems: "center" }}>
          <Typo size={15} color={exceeded ? colors.rose : colors.primary}>${Number(item.budget).toFixed(2)}</Typo>

          <TouchableOpacity onPress={handleEdit} style={styles.iconBtn}>
            <Icons.Pencil size={verticalScale(18)} color={isDark ? colors.white : colors.neutral900} />
          </TouchableOpacity>

          <TouchableOpacity onPress={confirmDelete} style={styles.iconBtn}>
            <Icons.Trash size={verticalScale(18)} color={isDark ? colors.white : colors.neutral900} />
          </TouchableOpacity>
        </View>
      </View>

      {/* NEW SMALL LABEL */}
      {exceeded && (
        <Typo size={12} color={colors.rose} style={{ marginTop: 3, marginBottom: 2 }}>
          ⚠ Over Budget
        </Typo>
      )}

      <Typo size={12} style={{ opacity: 0.7 }}>
        {new Date(item.startDate?.toDate?.() || item.startDate).toLocaleDateString()} → {new Date(item.endDate?.toDate?.() || item.endDate).toLocaleDateString()}
      </Typo>

      {item.note ? <Typo size={13} style={{ marginTop: 8, opacity: 0.85 }}>{item.note}</Typo> : null}

      <View style={{ marginTop: spacingY._12 }}>
        {loading ? (
          <ActivityIndicator />
        ) : (
          <>
            <View style={styles.progressRow}>
              <Typo size={13}>{spent !== null ? `$${spent.toFixed(2)}` : "$0.00"}</Typo>
              <Typo size={13} style={{ opacity: 0.7 }}>{`${percent.toFixed(0)}%`}</Typo>
            </View>

            <View style={[styles.progressBarBg, { backgroundColor: isDark ? colors.neutral700 : colors.neutral350 }]}>
              <View style={[
                styles.progressBarFill,
                {
                  width: `${percent}%`,
                  backgroundColor: exceeded ? colors.rose : colors.primary,
                }
              ]} />
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacingY._15,
    borderRadius: radius._15,
    marginBottom: spacingY._12,
    borderWidth: 1,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconBtn: {
    padding: spacingX._7,
    borderRadius: 8,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacingY._7,
  },
  progressBarBg: {
    height: verticalScale(10),
    borderRadius: 999,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 999,
  },
});



// app/(modals)/budgetModal.tsx
import React, { useState, useEffect } from "react";
import { Alert, View, StyleSheet, ScrollView, Platform } from "react-native";
import ModalWrapper from "@/components/ModalWrapper";
import Header from "@/components/Header";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Typo from "@/components/Typo";
import { spacingX, spacingY, colors } from "@/constants/theme";
import { useTheme } from "@/contexts/themeContext";
import { useAuth } from "@/contexts/authContext";
import { createOrUpdateBudget } from "@/services/budgetService";
import CategorySelect from "@/components/CategorySelect";
import WalletSelect from "@/components/WalletSelect";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function BudgetModal() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  const params = useLocalSearchParams();
  const editingId = (params?.id as string) || null;

  const [title, setTitle] = useState("");
  const [budget, setBudget] = useState("");
  const [category, setCategory] = useState("");
  const [walletId, setWalletId] = useState("");
  const [note, setNote] = useState("");
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  useEffect(() => {
    if (editingId) {
      if (params.title) setTitle(params.title as string);
      if (params.budget) setBudget(String(params.budget));
      if (params.category) setCategory(params.category as string);
      if (params.walletId) setWalletId(params.walletId as string);
      if (params.note) setNote(params.note as string);

      try {
        if (params.startDate) {
          const s = new Date(params.startDate as string);
          if (!isNaN(s.getTime())) setStartDate(s);
        }
        if (params.endDate) {
          const e = new Date(params.endDate as string);
          if (!isNaN(e.getTime())) setEndDate(e);
        }
      } catch {}
    }
  }, [editingId]);

  const submit = async () => {
  if (!title.trim() || !budget || !category || !walletId) {
    Alert.alert("Error", "Please fill all required fields.");
    return;
  }

  setLoading(true);
  const payload: any = {
    uid: user?.uid,
    title: title.trim(),
    budget: Number(budget),
    category,
    walletId,
    note,
    startDate,
    endDate,
  };

  if (editingId) payload.id = editingId;

  const res = await createOrUpdateBudget(payload);
  setLoading(false);

  if (!res.success) {
    Alert.alert("Budget", res.msg || "Failed to save budget");
    return;
  }

  Alert.alert("Success", editingId ? "Budget updated successfully!" : "Budget created successfully!");
  router.back();
};

  const onStartChange = (e: any, date?: Date) => {
    setShowStartPicker(Platform.OS === "ios");
    if (date) setStartDate(date);
  };

  const onEndChange = (e: any, date?: Date) => {
    setShowEndPicker(Platform.OS === "ios");
    if (date) setEndDate(date);
  };

  return (
    <ModalWrapper style={{ backgroundColor: isDark ? colors.neutral900 : colors.neutral100 }}>
      <View style={{ flex: 1, paddingHorizontal: spacingX._20 }}>
        <Header title={editingId ? "Edit Budget" : "Add Budget"} />

        <ScrollView contentContainerStyle={{ gap: spacingY._20, paddingBottom: spacingY._40 }}>
          <Input placeholder="Budget Title" value={title} onChangeText={setTitle} />
          <Input
            placeholder="Budget Amount"
            value={budget}
            onChangeText={(v) => setBudget(v.replace(/[^0-9]/g, ""))}
            keyboardType="numeric"
          />

          <CategorySelect value={category} onChange={setCategory} />
          <WalletSelect value={walletId} onChange={setWalletId} />

          <Input placeholder="Note (optional)" value={note} onChangeText={setNote} />

          <Typo color={isDark ? colors.white : colors.neutral900}>Select Duration</Typo>

          <View style={{ gap: spacingY._10 }}>
            <Button onPress={() => setShowStartPicker(true)} style={{ alignSelf: "flex-start", paddingHorizontal: 12 }}>
              <Typo>{`Start: ${startDate.toLocaleDateString()}`}</Typo>
            </Button>

            <Button onPress={() => setShowEndPicker(true)} style={{ alignSelf: "flex-start", paddingHorizontal: 12 }}>
              <Typo>{`End: ${endDate.toLocaleDateString()}`}</Typo>
            </Button>

            {showStartPicker && (
              <DateTimePicker value={startDate} mode="date" display="default" onChange={onStartChange} maximumDate={endDate} />
            )}

            {showEndPicker && (
              <DateTimePicker value={endDate} mode="date" display="default" onChange={onEndChange} minimumDate={startDate} />
            )}
          </View>
        </ScrollView>
      </View>

      <View style={{ paddingHorizontal: spacingX._20, paddingVertical: spacingY._20 }}>
        <Button loading={loading} onPress={submit}>
          <Typo color={isDark ? colors.black : colors.white} fontWeight="700" size={18}>
            {editingId ? "Update" : "Save"}
          </Typo>
        </Button>
      </View>
    </ModalWrapper>
  );
}

const styles = StyleSheet.create({});


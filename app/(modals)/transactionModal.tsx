import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  TouchableOpacity,
  TextInput,
} from "react-native";
import React, { useEffect, useState } from "react";
import ModalWrapper from "@/components/ModalWrapper";
import Header from "@/components/Header";
import BackButton from "@/components/BackButton";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import Typo from "@/components/Typo";
import { scale, verticalScale } from "@/utils/styling";
import * as Icons from "phosphor-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Button from "@/components/Button";
import { Dropdown } from "react-native-element-dropdown";
import useFetchData from "@/hooks/useFetchData";
import { TransactionType, WalletType } from "@/types";
import { useAuth } from "@/contexts/authContext";
import { orderBy, where, Timestamp } from "firebase/firestore";
import ImageUpload from "@/components/ImageUpload";
import { expenseCategories, transactionTypes } from "@/constants/data";
import {
  createOrUpdateTransaction,
  deleteTransaction,
} from "@/services/transactionService";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getCurrentLocation } from "@/services/locationService";
import { useTheme } from "@/contexts/themeContext";

const TransactionModal = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  type ParamType = {
    id: string;
    type: string;
    amount: string;
    category?: string;
    date: string | Timestamp;
    description?: string;
    image?: any;
    uid?: string;
    walletId: string;
    location?: { latitude: number; longitude: number } | null;
  };

  const params = useLocalSearchParams();

  const oldTransaction: ParamType | null = params.id
    ? {
        id: params.id as string,
        type: params.type as string,
        amount: params.amount as string,
        category: params.category as string | undefined,
        date: params.date as string | Timestamp,
        description: params.description as string | undefined,
        image: params.image ?? null,
        uid: params.uid as string | undefined,
        walletId: params.walletId as string,
        location: params.location
          ? JSON.parse(params.location as string)
          : null,
      }
    : null;

  const { data: wallets } = useFetchData<WalletType>("wallets", [
    where("uid", "==", user?.uid),
    orderBy("created", "desc"),
  ]);

  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [locLoading, setLocLoading] = useState(false);

  const [transaction, setTransaction] = useState<TransactionType>({
    type: "expense",
    amount: 0,
    description: "",
    category: "",
    date: new Date(),
    walletId: "",
    image: null,
    location: null,
  });

  const normalizeDate = (date: string | Date | Timestamp): Date => {
    if (date instanceof Date) return date;
    if (date instanceof Timestamp) return date.toDate();
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  };

  useEffect(() => {
    if (oldTransaction?.id) {
      setTransaction((prev) => ({
        ...prev,
        type: oldTransaction.type || "expense",
        amount: Number(oldTransaction.amount) || 0,
        description: oldTransaction.description || "",
        category: oldTransaction.category || "",
        date: normalizeDate(oldTransaction.date),
        walletId: oldTransaction.walletId || "",
        image: oldTransaction.image || null,
        location: oldTransaction.location || null,
      }));
    }
  }, [oldTransaction?.id]);

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (selectedDate) {
      setTransaction((prev) => ({ ...prev, date: selectedDate }));
    }
    setShowDatePicker(Platform.OS === "ios");
  };

  const onSelectImage = (file: any) => {
    if (file) setTransaction((prev) => ({ ...prev, image: file }));
  };

  const handleGetLocation = async () => {
    setLocLoading(true);
    const coords = await getCurrentLocation();
    setLocLoading(false);
    if (coords) {
      setTransaction((prev) => ({ ...prev, location: coords }));
      Alert.alert(
        "Location Added",
        "Current location has been tagged successfully!"
      );
    } else {
      Alert.alert(
        "Location",
        "Unable to fetch current location. Please check permissions."
      );
    }
  };

  const onSubmit = async () => {
    const { type, amount, category, date, walletId, image, description } =
      transaction;

    if (!walletId || !date || !amount || (type === "expense" && !category)) {
      Alert.alert("Transaction", "Please fill all the required fields.");
      return;
    }

    const transactionData: TransactionType = {
      type,
      amount,
      description,
      category,
      date: normalizeDate(date),
      walletId,
      image,
      uid: user?.uid,
      location: transaction.location || null,
    };

    if (oldTransaction?.id) transactionData.id = oldTransaction.id;

    setLoading(true);
    const res = await createOrUpdateTransaction(transactionData);
    setLoading(false);

    if (res.success) {
      router.back();
    } else {
      Alert.alert("Transaction", res.msg);
    }
  };

  const showDeleteAlert = () => {
    Alert.alert("Confirm", "Are you sure you want to delete this transaction?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDeleteTransaction },
    ]);
  };

  const onDeleteTransaction = async () => {
    if (oldTransaction?.id) {
      setLoading(true);
      const res = await deleteTransaction(
        oldTransaction.id,
        oldTransaction.walletId
      );
      setLoading(false);
      if (res.success) router.back();
      else Alert.alert("Transaction", res.msg);
    }
  };

  const handleTypeChange = (item: any) => {
    if (item?.value && item.value !== transaction.type) {
      setTransaction((prev) => ({ ...prev, type: item.value }));
    }
  };

  const handleWalletChange = (item: any) => {
    if (item?.value && item.value !== transaction.walletId) {
      setTransaction((prev) => ({ ...prev, walletId: item.value }));
    }
  };

  const handleCategoryChange = (item: any) => {
    if (item?.value && item.value !== transaction.category) {
      setTransaction((prev) => ({ ...prev, category: item.value }));
    }
  };

  return (
    <ModalWrapper>
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? colors.darkBackground : colors.lightBackground },
        ]}
      >
        <Header
          title={oldTransaction?.id ? "Update Transaction" : "Add Transaction"}
          leftIcon={<BackButton />}
          style={{ marginBottom: spacingY._10 }}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.form}
        >
          {/* Type */}
          <View style={styles.inputContainer}>
            <Typo
              color={isDark ? colors.white : colors.neutral900}
              size={16}
              fontWeight={"500"}
            >
              Type
            </Typo>
            <Dropdown
              style={[
                styles.dropdownContainer,
                { backgroundColor: isDark ? colors.neutral800 : colors.neutral200 },
              ]}
              activeColor={colors.neutral700}
              data={transactionTypes}
              labelField="label"
              valueField="value"
              value={transaction.type}
              placeholderStyle={[
                styles.dropdownPlaceholder,
                { color: isDark ? colors.neutral400 : colors.neutral500 },
              ]}
              selectedTextStyle={[
                styles.dropdownSelectedText,
                { color: isDark ? colors.white : colors.black },
              ]}
              onChange={handleTypeChange}
            />
          </View>

          {/* Wallet */}
          <View style={styles.inputContainer}>
            <Typo
              color={isDark ? colors.white : colors.neutral900}
              size={16}
              fontWeight={"500"}
            >
              Wallet
            </Typo>
            <Dropdown
              style={[
                styles.dropdownContainer,
                { backgroundColor: isDark ? colors.neutral800 : colors.neutral200 },
              ]}
              data={
                wallets?.map((wallet) => ({
                  label: `${wallet?.name} ($${wallet.amount})`,
                  value: wallet?.id,
                })) || []
              }
              labelField="label"
              valueField="value"
              value={transaction.walletId}
              placeholderStyle={[
                styles.dropdownPlaceholder,
                { color: isDark ? colors.neutral400 : colors.neutral500 },
              ]}
              selectedTextStyle={[
                styles.dropdownSelectedText,
                { color: isDark ? colors.white : colors.black },
              ]}
              onChange={handleWalletChange}
            />
          </View>

          {/* Category */}
          {transaction.type === "expense" && (
            <View style={styles.inputContainer}>
              <Typo
                color={isDark ? colors.white : colors.neutral900}
                size={16}
                fontWeight={"500"}
              >
                Expense Category
              </Typo>
              <Dropdown
                style={[
                  styles.dropdownContainer,
                  { backgroundColor: isDark ? colors.neutral800 : colors.neutral200 },
                ]}
                data={Object.values(expenseCategories)}
                labelField="label"
                valueField="value"
                value={transaction.category}
                placeholderStyle={[
                  styles.dropdownPlaceholder,
                  { color: isDark ? colors.neutral400 : colors.neutral500 },
                ]}
                selectedTextStyle={[
                  styles.dropdownSelectedText,
                  { color: isDark ? colors.white : colors.black },
                ]}
                onChange={handleCategoryChange}
              />
            </View>
          )}

          {/* Date */}
          <View style={styles.inputContainer}>
            <Typo
              color={isDark ? colors.white : colors.neutral900}
              size={16}
              fontWeight={"500"}
            >
              Date
            </Typo>
            {!showDatePicker && (
              <Pressable
                style={[
                  styles.dateInput,
                  { borderColor: isDark ? colors.neutral700 : colors.neutral300 },
                ]}
                onPress={() => setShowDatePicker(true)}
              >
                <Typo size={14} color={isDark ? colors.white : colors.black}>
                  {normalizeDate(transaction.date).toLocaleDateString()}
                </Typo>
              </Pressable>
            )}
            {showDatePicker && (
              <View>
                <DateTimePicker
                  themeVariant={isDark ? "dark" : "light"}
                  value={normalizeDate(transaction.date)}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={onDateChange}
                />
                {Platform.OS === "ios" && (
                  <TouchableOpacity
                    style={styles.datePickerButton}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Typo
                      size={15}
                      fontWeight={"500"}
                      color={isDark ? colors.white : colors.black}
                    >
                      OK
                    </Typo>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          {/* Amount */}
          <View style={styles.inputContainer}>
            <Typo color={isDark ? colors.white : colors.neutral900} size={16}>
              Amount
            </Typo>
            <TextInput
              keyboardType="numeric"
              value={transaction.amount?.toString()}
              onChangeText={(value) =>
                setTransaction((prev) => ({
                  ...prev,
                  amount: Number(value.replace(/[^0-9]/g, "")),
                }))
              }
              style={[
                styles.inputLarge,
                {
                  borderColor: isDark ? colors.neutral700 : colors.neutral500,
                  color: isDark ? colors.white : colors.black,
                  backgroundColor: isDark ? colors.neutral800 : colors.neutral200,
                },
              ]}
            />
          </View>

          {/* Description */}
          <View style={styles.inputContainer}>
            <View style={styles.flexRow}>
              <Typo color={isDark ? colors.white : colors.neutral900} size={16}>
                Description
              </Typo>
              <Typo color={colors.neutral500} size={14}>
                (optional)
              </Typo>
            </View>
            <TextInput
              value={transaction.description}
              multiline
              numberOfLines={2}
              style={[
                styles.input,
                {
                  height: verticalScale(100),
                  paddingVertical: 15,
                  borderColor: isDark ? colors.neutral700 : colors.neutral500,
                  color: isDark ? colors.white : colors.black,
                  backgroundColor: isDark ? colors.neutral800 : colors.neutral200,
                },
              ]}
              onChangeText={(value) =>
                setTransaction((prev) => ({ ...prev, description: value }))
              }
            />
          </View>

          {/* Image Upload */}
          <View style={styles.inputContainer}>
            <View style={styles.flexRow}>
              <Typo color={isDark ? colors.white : colors.neutral900} size={16}>
                Receipt
              </Typo>
              <Typo color={colors.neutral500} size={14}>
                (optional)
              </Typo>
            </View>
            <ImageUpload
              file={transaction.image}
              onSelect={onSelectImage}
              onClear={() =>
                setTransaction((prev) => ({ ...prev, image: null }))
              }
              placeholder="Upload Image"
            />
          </View>

          {/* Location */}
          <View style={styles.inputContainer}>
            <Typo color={isDark ? colors.white : colors.neutral900} size={16}>
              Location
            </Typo>
            {transaction.location ? (
              <View
                style={[
                  styles.dateInput,
                  { borderColor: isDark ? colors.neutral700 : colors.neutral300 },
                ]}
              >
                <Typo size={14} color={isDark ? colors.white : colors.black}>
                  📍 {transaction.location.latitude.toFixed(4)},{" "}
                  {transaction.location.longitude.toFixed(4)}
                </Typo>
              </View>
            ) : (
              <Button
                loading={locLoading}
                onPress={handleGetLocation}
                style={{ backgroundColor: colors.neutral700 }}
              >
                <Typo color={colors.white}>📍 Get Current Location</Typo>
              </Button>
            )}
          </View>
        </ScrollView>
      </View>

      <View style={styles.footer}>
        {oldTransaction?.id && !loading && (
          <Button
            style={{ backgroundColor: colors.rose, paddingHorizontal: spacingX._15 }}
            onPress={showDeleteAlert}
          >
            <Icons.Trash
              color={colors.white}
              size={verticalScale(24)}
              weight="bold"
            />
          </Button>
        )}
        <Button loading={loading} onPress={onSubmit} style={{ flex: 1 }}>
          <Typo
            color={isDark ? colors.white : colors.black}
            size={20}
            fontWeight="bold"
          >
            {oldTransaction?.id ? "Update" : "Submit"}
          </Typo>
        </Button>
      </View>
    </ModalWrapper>
  );
};

export default TransactionModal;

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacingY._20 },
  form: {
    gap: spacingY._20,
    paddingVertical: spacingY._15,
    paddingBottom: spacingY._40,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: spacingX._20,
    gap: scale(12),
    paddingTop: spacingY._15,
    borderTopColor: colors.neutral700,
    marginBottom: spacingY._5,
    borderTopWidth: 1,
  },
  inputContainer: { gap: spacingY._10 },
  flexRow: { flexDirection: "row", alignItems: "center", gap: spacingX._5 },
  dateInput: {
    flexDirection: "row",
    height: verticalScale(54),
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius._17,
    paddingHorizontal: spacingX._15,
  },
  datePickerButton: {
    backgroundColor: colors.neutral700,
    alignSelf: "flex-end",
    padding: spacingY._7,
    marginRight: spacingX._7,
    paddingHorizontal: spacingY._15,
    borderRadius: radius._10,
  },
  dropdownContainer: {
    height: verticalScale(54),
    borderWidth: 1,
    paddingHorizontal: spacingX._15,
    borderRadius: radius._15,
  },
  dropdownSelectedText: { fontSize: verticalScale(14) },
  dropdownPlaceholder: {},
  input: {
    borderWidth: 1,
    borderRadius: radius._10,
    paddingHorizontal: spacingX._10,
  },
  inputLarge: {
    borderWidth: 1,
    borderRadius: radius._10,
    paddingHorizontal: spacingX._15,
    height: verticalScale(54),
  },
});


import { ResponseType, TransactionType, WalletType } from "@/types";
import { uploadFileToCloudinary } from "./imageService";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { firestore } from "@/config/firebase";
import { createOrUpdateWallet } from "./walletService";
import { getLast12Months, getLast7Days, getYearsRange } from "@/utils/common";
import { scale } from "@/utils/styling";
import { colors } from "@/constants/theme";
import * as Location from "expo-location";

// Helper: Theme-aware color
const getThemedColor = (isDark: boolean, darkColor: string, lightColor: string) => {
  return isDark ? darkColor : lightColor;
};

// Helper to fetch current location
export const getCurrentLocation = async (): Promise<{ latitude: number; longitude: number } | null> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    const loc = await Location.getCurrentPositionAsync({});
    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
  } catch (error) {
    console.error("Error fetching location: ", error);
    return null;
  }
};

// Create or update transaction
export const createOrUpdateTransaction = async (
  transactionData: Partial<TransactionType>
) => {
  try {
    const { id, type, amount, walletId, image } = transactionData;

    if (!amount || amount <= 0 || !walletId || !type) {
      return { success: false, msg: "Invalid transaction data!" };
    }

    // Updating existing transaction
    if (id) {
      const oldTransactionSnapshot = await getDoc(doc(firestore, "transactions", id));
      const oldTransaction = oldTransactionSnapshot.data() as TransactionType;

      const shouldRevertOriginal =
        oldTransaction.type != type ||
        oldTransaction.amount != amount ||
        oldTransaction.walletId != walletId;

      if (shouldRevertOriginal) {
        const res = await revertAndUpdateWallets(oldTransaction, Number(amount!), type, walletId!);
        if (!res.success) return res;
      }
    } else {
      const res = await updateWalletForNewTransaction(walletId!, Number(amount!), type);
      if (!res.success) return res;
    }

    // Upload image if provided
    if (image) {
      const imageUploadResponse = await uploadFileToCloudinary(image, "transactions");
      if (!imageUploadResponse.success) {
        return { success: false, msg: imageUploadResponse.msg || "Failed to upload image" };
      }
      transactionData.image = imageUploadResponse.data;
    }

    // Fetch current location
    const location = await getCurrentLocation();
    transactionData.location = location;

    const transactionRef = id
      ? doc(firestore, "transactions", id)
      : doc(collection(firestore, "transactions"));

    await setDoc(transactionRef, transactionData, { merge: true });

    return { success: true, data: { ...transactionData, id: transactionRef.id } };
  } catch (error: any) {
    console.error("Error creating or updating transaction:", error);
    return { success: false, msg: error.message };
  }
};

// Update wallet for new transaction
export const updateWalletForNewTransaction = async (walletId: string, amount: number, type: string) => {
  try {
    const walletRef = doc(firestore, "wallets", walletId);
    const walletSnapshot = await getDoc(walletRef);

    if (!walletSnapshot.exists()) return { success: false, msg: "Wallet not found!" };

    const walletData = walletSnapshot.data() as WalletType;

    if (type === "expense" && walletData.amount! - amount < 0) {
      return { success: false, msg: "Selected wallet doesn't have enough balance" };
    }

    const updatedWalletAmount = type === "income"
      ? Number(walletData.amount!) + amount
      : Number(walletData.amount!) - amount;

    const updateType = type === "income" ? "totalIncome" : "totalExpenses";
    const updatedTotals = type === "income"
      ? Number(walletData.totalIncome!) + amount
      : Number(walletData.totalExpenses!) + amount;

    await updateDoc(walletRef, { amount: updatedWalletAmount, [updateType]: updatedTotals });

    return { success: true };
  } catch (error) {
    console.error("Error updating wallet for new transaction:", error);
    return { success: false, msg: "Could not update the wallet!" };
  }
};

// Revert and update wallets for transaction update
export const revertAndUpdateWallets = async (
  oldTransaction: TransactionType,
  newTransactionAmount: number,
  newTransactionType: string,
  newWalletId: string
) => {
  try {
    const originalWalletSnapshot = await getDoc(doc(firestore, "wallets", oldTransaction.walletId));
    const originalWallet = originalWalletSnapshot.data() as WalletType;

    let newWalletSnapshot = await getDoc(doc(firestore, "wallets", newWalletId));
    let newWallet = newWalletSnapshot.data() as WalletType;

    const revertType = oldTransaction.type === "income" ? "totalIncome" : "totalExpenses";
    const revertIncomeExpense: number = oldTransaction.type === "income"
      ? -Number(oldTransaction.amount!)
      : Number(oldTransaction.amount!);

    const revertedWalletAmount = Number(originalWallet.amount!) + revertIncomeExpense;
    const revertedIncomeExpenseAmount = Number(originalWallet[revertType]!) - Number(oldTransaction.amount!);

    // Check balance constraints
    if (newTransactionType === "expense") {
      if (oldTransaction.walletId === newWalletId && revertedWalletAmount < newTransactionAmount) {
        return { success: false, msg: "The selected wallet doesn't have enough balance!" };
      }
      if (newWallet.amount! < newTransactionAmount) {
        return { success: false, msg: "The selected wallet doesn't have enough balance!" };
      }
    }

    await createOrUpdateWallet({ id: oldTransaction.walletId, amount: revertedWalletAmount, [revertType]: revertedIncomeExpenseAmount });

    // Re-fetch new wallet after reverting original
    newWalletSnapshot = await getDoc(doc(firestore, "wallets", newWalletId));
    newWallet = newWalletSnapshot.data() as WalletType;

    const updateType = newTransactionType === "income" ? "totalIncome" : "totalExpenses";
    const updateWalletAmount = newTransactionType === "income"
      ? Number(newTransactionAmount)
      : -Number(newTransactionAmount);

    const newWalletAmount = Number(newWallet.amount!) + updateWalletAmount;
    const newIncomeExpenseAmount = Number(newWallet[updateType]!) + Number(newTransactionAmount);

    await createOrUpdateWallet({ id: newWalletId, amount: newWalletAmount, [updateType]: newIncomeExpenseAmount });

    return { success: true };
  } catch (error) {
    console.error("Error updating wallets:", error);
    return { success: false, msg: "Could not update the wallet!" };
  }
};

// Delete transaction and adjust wallet
export const deleteTransaction = async (transactionId: string, walletId: string) => {
  try {
    const transactionRef = doc(firestore, "transactions", transactionId);
    const transactionSnapshot = await getDoc(transactionRef);

    if (!transactionSnapshot.exists()) return { success: false, msg: "Transaction not found" };

    const transactionData = transactionSnapshot.data() as TransactionType;
    const transactionType = transactionData.type!;
    const transactionAmount = Number(transactionData.amount!);

    const walletRef = doc(firestore, "wallets", walletId);
    const walletSnapshot = await getDoc(walletRef);

    if (!walletSnapshot.exists()) return { success: false, msg: "Wallet not found" };

    const walletData = walletSnapshot.data() as WalletType;
    const updateType = transactionType === "income" ? "totalIncome" : "totalExpenses";

    const newWalletAmount = transactionType === "income"
      ? walletData.amount! - transactionAmount
      : walletData.amount! + transactionAmount;

    const updatedTotals = walletData[updateType]! - transactionAmount;

    if (transactionType === "income" && newWalletAmount < 0) {
      return { success: false, msg: "You cannot delete this transaction" };
    }

    await createOrUpdateWallet({ id: walletId, amount: newWalletAmount, [updateType]: updatedTotals });
    await deleteDoc(transactionRef);

    return { success: true, msg: "Transaction deleted and wallet updated" };
  } catch (error) {
    console.error("Error deleting transaction and updating wallet:", error);
    return { success: false, msg: "Failed to delete transaction or update wallet" };
  }
};

/// Statistics (theme-aware)
export const fetchWeeklyStats = async (uid: string, isDark = false): Promise<ResponseType> => {
  try {
    const db = firestore;
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);

    const transactionsQuery = query(
      collection(db, "transactions"),
      where("date", ">=", Timestamp.fromDate(sevenDaysAgo)),
      where("date", "<=", Timestamp.fromDate(today)),
      orderBy("date", "desc"),
      where("uid", "==", uid)
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const weeklyData = getLast7Days();
    const transactions: TransactionType[] = [];

    querySnapshot.forEach((doc) => {
      const transaction = doc.data() as TransactionType;
      transaction.id = doc.id;
      transactions.push(transaction);

      const transactionDate = (transaction.date as Timestamp).toDate().toISOString().split("T")[0];
      const dayData = weeklyData.find((day) => day.date === transactionDate);

      if (dayData) {
        if (transaction.type === "income") dayData.income += transaction.amount;
        else if (transaction.type === "expense") dayData.expense += transaction.amount;
      }
    });

    const stats = weeklyData.flatMap((day) => [
      {
        value: day.income,
        label: day.day,
        spacing: scale(4),
        labelWidth: scale(30),
        frontColor: getThemedColor(isDark, colors.primaryDark, colors.primaryLight),
      },
      { value: day.expense, frontColor: getThemedColor(isDark, colors.rose, colors.rose) },
    ]);

    return { success: true, data: { stats, transactions } };
  } catch (error) {
    console.error("Error fetching weekly transactions:", error);
    return { success: false, msg: "Failed to fetch weekly transactions" };
  }
};

export const fetchMonthlyStats = async (uid: string, isDark = false): Promise<ResponseType> => {
  try {
    const db = firestore;
    const today = new Date();
    const twelveMonthsAgo = new Date(today);
    twelveMonthsAgo.setMonth(today.getMonth() - 12);

    const transactionsQuery = query(
      collection(db, "transactions"),
      where("date", ">=", Timestamp.fromDate(twelveMonthsAgo)),
      where("date", "<=", Timestamp.fromDate(today)),
      orderBy("date", "desc"),
      where("uid", "==", uid)
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const monthlyData = getLast12Months();
    const transactions: TransactionType[] = [];

    querySnapshot.forEach((doc) => {
      const transaction = doc.data() as TransactionType;
      transaction.id = doc.id;
      transactions.push(transaction);

      const transactionDate = (transaction.date as Timestamp).toDate();
      const monthName = transactionDate.toLocaleString("default", { month: "short" });
      const shortYear = transactionDate.getFullYear().toString().slice(-2);
      const monthData = monthlyData.find((month) => month.month === `${monthName} ${shortYear}`);

      if (monthData) {
        if (transaction.type === "income") monthData.income += transaction.amount;
        else if (transaction.type === "expense") monthData.expense += transaction.amount;
      }
    });

    const stats = monthlyData.flatMap((month) => [
      {
        value: month.income,
        label: month.month,
        spacing: scale(4),
        labelWidth: scale(46),
        frontColor: getThemedColor(isDark, colors.primaryDark, colors.primaryLight),
      },
      { value: month.expense, frontColor: getThemedColor(isDark, colors.rose, colors.rose) },
    ]);

    return { success: true, data: { stats, transactions } };
  } catch (error) {
    console.error("Error fetching monthly transactions:", error);
    return { success: false, msg: "Failed to fetch monthly transactions" };
  }
};

export const fetchYearlyStats = async (uid: string, isDark = false): Promise<ResponseType> => {
  try {
    const db = firestore;
    const transactionsQuery = query(
      collection(db, "transactions"),
      orderBy("date", "desc"),
      where("uid", "==", uid)
    );

    const querySnapshot = await getDocs(transactionsQuery);
    const transactions: TransactionType[] = [];

    const firstTransaction = querySnapshot.docs.reduce((earliest, doc) => {
      const transactionDate = doc.data().date.toDate();
      return transactionDate < earliest ? transactionDate : earliest;
    }, new Date());

    const firstYear = firstTransaction.getFullYear();
    const currentYear = new Date().getFullYear();
    const yearlyData = getYearsRange(firstYear, currentYear);

    querySnapshot.forEach((doc) => {
      const transaction = doc.data() as TransactionType;
      transaction.id = doc.id;
      transactions.push(transaction);

      const transactionYear = (transaction.date as Timestamp).toDate().getFullYear();
      const yearData = yearlyData.find((item: any) => item.year === transactionYear.toString());

      if (yearData) {
        if (transaction.type === "income") yearData.income += transaction.amount;
        else if (transaction.type === "expense") yearData.expense += transaction.amount;
      }
    });

    const stats = yearlyData.flatMap((year: any) => [
      {
        value: year.income,
        label: year.year,
        spacing: scale(4),
        labelWidth: scale(35),
        frontColor: getThemedColor(isDark, colors.primaryDark, colors.primaryLight),
      },
      { value: year.expense, frontColor: getThemedColor(isDark, colors.rose, colors.rose) },
    ]);

    return { success: true, data: { stats, transactions } };
  } catch (error) {
    console.error("Error fetching yearly transactions:", error);
    return { success: false, msg: "Failed to fetch yearly transactions" };
  }
};

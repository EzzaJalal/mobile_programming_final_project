import { CategoryType, ExpenseCategoriesType } from "@/types";
import { colors } from "./theme";
import * as Icons from "phosphor-react-native";
import { Appearance } from "react-native";

const colorScheme = Appearance.getColorScheme();
const isDark = colorScheme === "dark";

export const expenseCategories: ExpenseCategoriesType = {
  groceries: {
    label: "Groceries",
    value: "groceries",
    icon: Icons.ShoppingCart,
    bgColor: isDark ? "#9CA3AF" : "#4B5563",
  },
  rent: {
    label: "Rent",
    value: "rent",
    icon: Icons.House,
    bgColor: isDark ? "#38BDF8" : "#075985",
  },
  utilities: {
    label: "Utilities",
    value: "utilities",
    icon: Icons.Lightbulb,
    bgColor: isDark ? "#FACC15" : "#ca8a04",
  },
  transportation: {
    label: "Transportation",
    value: "transportation",
    icon: Icons.Car,
    bgColor: isDark ? "#F59E0B" : "#b45309",
  },
  entertainment: {
    label: "Entertainment",
    value: "entertainment",
    icon: Icons.FilmStrip,
    bgColor: isDark ? "#14B8A6" : "#0f766e",
  },
  dining: {
    label: "Dining",
    value: "dining",
    icon: Icons.ForkKnife,
    bgColor: isDark ? "#F472B6" : "#be185d",
  },
  health: {
    label: "Health",
    value: "health",
    icon: Icons.Heart,
    bgColor: isDark ? "#FB7185" : "#e11d48",
  },
  insurance: {
    label: "Insurance",
    value: "insurance",
    icon: Icons.ShieldCheck,
    bgColor: isDark ? "#737373" : "#404040",
  },
  savings: {
    label: "Savings",
    value: "savings",
    icon: Icons.PiggyBank,
    bgColor: isDark ? "#10B981" : "#065F46",
  },
  clothing: {
    label: "Clothing",
    value: "clothing",
    icon: Icons.TShirt,
    bgColor: isDark ? "#A78BFA" : "#7c3aed",
  },
  personal: {
    label: "Personal",
    value: "personal",
    icon: Icons.User,
    bgColor: isDark ? "#D946EF" : "#a21caf",
  },
  others: {
    label: "Others",
    value: "others",
    icon: Icons.DotsThreeOutline,
    bgColor: isDark ? "#737373" : "#525252",
  },
};

export const incomeCategory: CategoryType = {
  label: "Income",
  value: "income",
  icon: Icons.CurrencyDollarSimple,
  bgColor: isDark ? "#22C55E" : "#16a34a",
};

export const transactionTypes = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];


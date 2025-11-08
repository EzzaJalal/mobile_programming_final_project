import { scale } from "@/utils/styling";

export const shortenLabel = (label: string, maxLength = 10) => {
  if (!label) return "";
  return label.length > maxLength ? label.substring(0, maxLength) + "…" : label;
};

export const formatBudgetChartData = (arr: { label: string; value: number }[], color: string) => {
  const labelWidth = scale(70);

  return arr.map((item) => ({
    value: item.value,
    label: shortenLabel(item.label, 9),
    frontColor: color,
    labelWidth,
  }));
};

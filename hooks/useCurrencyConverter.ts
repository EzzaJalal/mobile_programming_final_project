import { useEffect, useState } from "react";
import { convertCurrency } from "@/services/currencyService";

export const useCurrencyConverter = (
  amount: number,
  from: string,
  to: string
) => {
  const [converted, setConverted] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (amount === undefined || amount === null || isNaN(amount)) return;
    if (!from || !to) return;

    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const convert = async () => {
      setLoading(true);
      try {
        // Same-currency shortcut
        if (from === to) {
          if (mounted) setConverted(amount);
          return;
        }

        const result = await convertCurrency(amount, from, to);

        // Normalize result (handle number | string | object shapes)
        let value = 0;

        if (typeof result === "number") {
          value = result;
        } else if (typeof result === "string") {
          const parsed = parseFloat(result);
          value = Number.isFinite(parsed) ? parsed : 0;
        } else if (typeof result === "object" && result !== null) {
          // Safely treat result as a dictionary and probe common fields
          const r = result as Record<string, any>;
          const candidates = [
            r.converted,
            r.result,
            r.value,
            r.rate,
            r.amount,
            r.conversion,
          ];

          for (const cand of candidates) {
            const n = Number(cand);
            if (Number.isFinite(n)) {
              value = n;
              break;
            }
          }
        } else {
          value = 0;
        }

        if (!Number.isFinite(value)) value = 0;

        // Accept the conversion if it's a valid number.
        // Also allow zero when amount === 0 (0 converted is valid).
        if (!isNaN(value) && (value > 0 || amount === 0)) {
          if (mounted) setConverted(value);
        } else {
          console.warn(
            "⚠️ useCurrencyConverter: unexpected conversion result:",
            result
          );
          if (mounted) setConverted(amount); // fallback to original amount
        }
      } catch (err) {
        console.error("❌ Currency conversion error:", err);
        if (mounted) setConverted(amount);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // debounce to avoid rapid calls when switching currencies quickly
    timeoutId = setTimeout(convert, 400);

    return () => {
      mounted = false;
      clearTimeout(timeoutId);
    };
  }, [amount, from, to]);

  return { converted, loading };
};



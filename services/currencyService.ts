import axios from "axios";

const BASE_URL = "https://open.er-api.com/v6/latest"; // reliable, no key required

/**
 * Converts an amount from one currency to another.
 */
export const convertCurrency = async (
  amount: number,
  from: string,
  to: string
): Promise<number> => {
  try {
    const response = await axios.get(`${BASE_URL}/${from}`);
    const data = response.data;

    if (data && data.result === "success") {
      const rate = data.rates[to];
      if (rate && typeof rate === "number") {
        return amount * rate;
      }
    }

    console.warn("⚠️ convertCurrency: unexpected response", data);
    return 0;
  } catch (err) {
    console.error("❌ convertCurrency failed:", err);
    return 0;
  }
};

/**
 * Optionally fetch supported currencies (from this API’s `rates` object).
 */
export const getSupportedCurrencies = async (): Promise<string[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/USD`);
    const data = response.data;
    if (data && data.rates) {
      return Object.keys(data.rates).sort();
    }
    return [];
  } catch (err) {
    console.error("getSupportedCurrencies failed:", err);
    return [];
  }
};


import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFERRED_CURRENCY_KEY = "preferredCurrency";
export const DEFAULT_CURRENCY = "USD";


type CurrencyContextType = {
  currency: string;
  setCurrency: (cur: string) => void;
};

const CurrencyContext = createContext<CurrencyContextType>({
  currency: DEFAULT_CURRENCY,
  setCurrency: () => {},
});

export const useCurrency = () => useContext(CurrencyContext);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency, setCurrencyState] = useState("USD");

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(PREFERRED_CURRENCY_KEY);
        if (saved) setCurrencyState(saved);
      } catch (err) {
        console.error("Failed to load preferred currency:", err);
      }
    })();
  }, []);

  const setCurrency = async (cur: string) => {
    try {
      if (cur !== currency) {
        setCurrencyState(cur);
        await AsyncStorage.setItem(PREFERRED_CURRENCY_KEY, cur);
      }
    } catch (err) {
      console.error("Failed to save preferred currency:", err);
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};


import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Switch,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import ScreenWrapper from "@/components/ScreenWrapper";
import Header from "@/components/Header";
import Typo from "@/components/Typo";
import BackButton from "@/components/BackButton";
import { useTheme } from "@/contexts/themeContext";
import { useCurrency } from "@/contexts/currencyContext";
import { getSupportedCurrencies } from "@/services/currencyService";
import { colors, spacingX, spacingY, radius } from "@/constants/theme";

const SettingsModal = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const { currency, setCurrency } = useCurrency();

  const [currencies, setCurrencies] = useState<string[]>([]);
  const [filtered, setFiltered] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCurrencyList, setShowCurrencyList] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await getSupportedCurrencies();
        setCurrencies(list);
        setFiltered(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    const lower = text.toLowerCase();
    setFiltered(currencies.filter((item) => item.toLowerCase().includes(lower)));
  };

  const handleSelect = (cur: string) => {
    setCurrency(cur);
    setShowCurrencyList(false); // close menu after selection
  };

  return (
    <ScreenWrapper
      style={{
        backgroundColor: isDark ? colors.darkBackground : colors.lightBackground,
      }}
    >
      <Header title="Settings" leftIcon={<BackButton />} />

      {/* Theme Section */}
      <View style={styles.section}>
        <Typo
          size={18}
          fontWeight="500"
          color={isDark ? colors.neutral100 : colors.black}
        >
          Dark Mode
        </Typo>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: colors.neutral400, true: colors.primary }}
          thumbColor={isDark ? colors.white : colors.neutral700}
        />
      </View>

      {/* Currency Selector Section */}
      <View style={styles.section}>
        <Typo
          size={18}
          fontWeight="500"
          color={isDark ? colors.neutral100 : colors.black}
        >
          Preferred Currency
        </Typo>

        {/* Collapsible Selector Button */}
        <TouchableOpacity
          onPress={() => setShowCurrencyList((prev) => !prev)}
          style={[
            styles.selectorButton,
            {
              backgroundColor: isDark ? colors.neutral900 : colors.neutral200,
            },
          ]}
        >
          <Typo
            size={16}
            color={isDark ? colors.white : colors.neutral900}
            fontWeight="500"
          >
            {currency}
          </Typo>
          <Typo size={16} color={isDark ? colors.neutral400 : colors.neutral600}>
            {showCurrencyList ? "▲" : "▼"}
          </Typo>
        </TouchableOpacity>

        {/* Dropdown Content */}
        {showCurrencyList && (
          <View
            style={[
              styles.dropdownContainer,
              {
                backgroundColor: isDark ? colors.neutral900 : colors.neutral100,
              },
            ]}
          >
            <TextInput
              style={[
                styles.searchInput,
                {
                  backgroundColor: isDark
                    ? colors.neutral800
                    : colors.neutral200,
                  color: isDark ? colors.white : colors.neutral900,
                },
              ]}
              placeholder="Search currency..."
              placeholderTextColor={isDark ? colors.neutral500 : colors.neutral400}
              value={search}
              onChangeText={handleSearch}
            />

            {loading ? (
              <ActivityIndicator size="large" color={colors.primary} />
            ) : filtered.length === 0 ? (
              <Typo
                size={16}
                color={isDark ? colors.neutral400 : colors.neutral700}
                style={{ textAlign: "center", marginTop: spacingY._20 }}
              >
                No currencies found
              </Typo>
            ) : (
              <FlatList
                data={filtered}
                style={{ maxHeight: 250 }}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => handleSelect(item)}
                    style={[
                      styles.item,
                      {
                        backgroundColor:
                          currency === item
                            ? colors.primary
                            : isDark
                            ? colors.neutral900
                            : colors.neutral200,
                      },
                    ]}
                  >
                    <Typo
                      size={16}
                      color={
                        currency === item
                          ? colors.white
                          : isDark
                          ? colors.white
                          : colors.neutral900
                      }
                    >
                      {item}
                    </Typo>
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
};

export default SettingsModal;

const styles = StyleSheet.create({
  section: {
    marginVertical: spacingY._20,
    gap: spacingY._10,
    paddingHorizontal: spacingX._20,
  },
  selectorButton: {
    paddingVertical: spacingY._12,
    paddingHorizontal: spacingX._15,
    borderRadius: radius._10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownContainer: {
    marginTop: spacingY._10,
    padding: spacingY._10,
    borderRadius: radius._10,
  },
  searchInput: {
    padding: spacingY._10,
    borderRadius: radius._10,
    marginBottom: spacingY._10,
  },
  item: {
    paddingVertical: spacingY._12,
    paddingHorizontal: spacingX._10,
    borderRadius: radius._10,
    marginBottom: spacingY._7,
  },
});
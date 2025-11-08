import { StyleSheet, TouchableOpacity, View } from "react-native";
import React from "react";
import * as Icons from "phosphor-react-native";
import { colors, radius } from "@/constants/theme";
import { ImageUploadProps } from "@/types";
import { Image } from "expo-image";
import { scale, verticalScale } from "@/utils/styling";
import * as ImagePicker from "expo-image-picker";
import Typo from "./Typo";
import { getFilePath } from "@/services/imageService";
import { useTheme } from "@/contexts/themeContext";

const ImageUpload = ({
  file = null,
  onSelect,
  onClear,
  containerStyle,
  imageStyle,
  placeholder = "",
  isDark: isDarkProp,
}: ImageUploadProps & { isDark?: boolean }) => {
  const { theme } = useTheme();
  const isDark = isDarkProp ?? theme === "dark";

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled && result.assets?.length) {
      onSelect(result.assets[0]);
    }
  };

  return (
    <View>
      {!file ? (
        <TouchableOpacity
          onPress={pickImage}
          style={[
            styles.inputContainer,
            containerStyle,
            {
              backgroundColor: isDark
                ? colors.neutral800
                : colors.neutral200,
              borderColor: isDark
                ? colors.neutral500
                : colors.neutral400,
            },
          ]}
        >
          <Icons.UploadSimple
            color={isDark ? colors.white : colors.neutral700}
            size={verticalScale(22)}
          />
          {placeholder && (
            <Typo size={15} color={isDark ? colors.white : colors.neutral700}>
              {placeholder}
            </Typo>
          )}
        </TouchableOpacity>
      ) : (
        <View style={[styles.image, imageStyle]}>
          <Image
            style={{ flex: 1 }}
            source={getFilePath(file)}
            contentFit="cover"
            transition={100}
          />
          <TouchableOpacity onPress={onClear} style={styles.deleteIcon}>
            <Icons.XCircle
              color={colors.white}
              size={verticalScale(24)}
              weight="fill"
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ImageUpload;

const styles = StyleSheet.create({
  image: {
    height: scale(150),
    width: scale(150),
    borderRadius: radius._15,
    overflow: "hidden",
  },
  inputContainer: {
    height: verticalScale(54),
    borderRadius: radius._15,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "dashed",
  },
  deleteIcon: {
    position: "absolute",
    top: scale(6),
    right: scale(6),
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
});

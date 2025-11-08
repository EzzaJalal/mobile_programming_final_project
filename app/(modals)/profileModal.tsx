import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { colors, spacingX, spacingY } from "@/constants/theme";
import ModalWrapper from "@/components/ModalWrapper";
import Header from "@/components/Header";
import Typo from "@/components/Typo";
import Input from "@/components/Input";
import { useAuth } from "@/contexts/authContext";
import { UserDataType } from "@/types";
import ImageUpload from "@/components/ImageUpload";
import Button from "@/components/Button";
import { Image } from "expo-image";
import { verticalScale } from "@/utils/styling";
import * as Icons from "phosphor-react-native";
import * as ImagePicker from "expo-image-picker";
import { getProfileImage } from "@/services/imageService";
import { updateUser } from "@/services/userService";
import { useRouter } from "expo-router";
import BackButton from "@/components/BackButton";
import { useTheme } from "@/contexts/themeContext";

const ProfileModal = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  let [userData, setUserData] = useState<UserDataType>({
    name: "",
    image: null,
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, updateUserData } = useAuth();

  useEffect(() => {
    setUserData({ name: user?.name || "", image: user?.image || null });
  }, [user]);

  const onPickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      aspect: [4, 3],
      quality: 0.5,
    });
    if (!result.canceled) setUserData({ ...userData, image: result.assets?.[0] });
  };

  const onSubmit = async () => {
    if (!userData.name.trim() || !userData.image) {
      Alert.alert("User", "Please fill all the fields!");
      return;
    }
    setLoading(true);
    const res = await updateUser(user?.uid as string, userData);
    setLoading(false);
    if (res.success) {
      updateUserData(user?.uid as string);
      router.back();
    } else {
      Alert.alert("User", res.msg);
    }
  };

  return (
    <ModalWrapper style={{ backgroundColor: isDark ? colors.neutral900 : colors.neutral100 }}>
      <View style={styles.container}>
        <Header
          title="Update Profile"
          leftIcon={<BackButton />}
          style={{ marginBottom: spacingY._10 }}
        />
        <ScrollView contentContainerStyle={styles.form}>
          <View style={styles.avatarContainer}>
            <Image
              style={styles.avatar}
              source={getProfileImage(userData.image)}
              contentFit="cover"
              transition={100}
            />
            <TouchableOpacity style={[styles.editIcon, { backgroundColor: isDark ? colors.neutral100 : colors.neutral900 }]} onPress={onPickImage}>
              <Icons.Pencil size={verticalScale(20)} color={isDark ? colors.neutral900 : colors.neutral100} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Typo color={isDark ? colors.neutral400 : colors.neutral900}>Name</Typo>
            <Input
              placeholder="Name"
              placeholderTextColor={isDark ? colors.neutral500 : colors.neutral400}
              value={userData.name}
              onChangeText={(value) => setUserData({ ...userData, name: value })}
            />
          </View>
        </ScrollView>
      </View>
      <View style={[styles.footer, { borderTopColor: isDark ? colors.neutral700 : colors.neutral300 }]}>
        <Button onPress={onSubmit} style={{ flex: 1 }} loading={loading}>
          <Typo color={isDark ? colors.black : colors.white} fontWeight="700" size={18}>
            Update
          </Typo>
        </Button>
      </View>
    </ModalWrapper>
  );
};

export default ProfileModal;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", paddingHorizontal: spacingY._20 },
  footer: { alignItems: "center", flexDirection: "row", justifyContent: "center", paddingHorizontal: spacingX._20, gap: 12, paddingTop: spacingY._15, borderTopWidth: 1, marginBottom: spacingY._5 },
  form: { gap: spacingY._30, marginTop: spacingY._15 },
  avatarContainer: { position: "relative", alignSelf: "center" },
  avatar: { alignSelf: "center", backgroundColor: colors.neutral300, height: verticalScale(135), width: verticalScale(135), borderRadius: 200, borderWidth: 1, borderColor: colors.neutral500 },
  editIcon: { position: "absolute", bottom: spacingY._5, right: spacingY._7, borderRadius: 100, shadowColor: colors.black, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 4, padding: spacingY._7 },
  inputContainer: { gap: spacingY._10 },
});

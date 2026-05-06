import {
  apiService,
  extractAuthTokenFromResponse,
  extractCustomerNameFromResponse,
} from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const OTP_LENGTH = 6;
const OTP_DEBUG_MOBILE = "9979857311";

const normalizeMobile = (value: string) => value.replace(/\D/g, "");

const extractOtpFromResponse = (response: any): string | null => {
  const candidates = [
    response?.otp,
    response?.data?.otp,
    response?.result?.otp,
    response?.payload?.otp,
  ];
  const otp = candidates.find(
    (candidate) =>
      typeof candidate === "string" && /^\d{6}$/.test(candidate.trim()),
  );
  return otp?.trim() ?? null;
};

export default function SignInScreen() {
  const router = useRouter();
  const setNameInStore = useAuthStore((state) => state.setName);
  const setMobileInStore = useAuthStore((state) => state.setMobile);
  const setTokenInStore = useAuthStore((state) => state.setToken);
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

  const [mobile, setMobile] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill(""),
  );
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [focusedOtp, setFocusedOtp] = useState<number | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  const otpRefs = useRef<(TextInput | null)[]>([]);
  const otpValue = otpDigits.join("");

  const handleOtpChange = (val: string, idx: number) => {
    const digit = val.replace(/[^0-9]/g, "").slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    if (digit && idx < OTP_LENGTH - 1) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, idx: number) => {
    if (e.nativeEvent.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleChangeNumber = () => {
    setOtpDigits(Array(OTP_LENGTH).fill(""));
    setOtpSent(false);
    setDebugOtp(null);
  };

  const handleSendOtp = async () => {
    const sanitizedMobile = mobile.trim();
    if (!sanitizedMobile) {
      Alert.alert("Missing mobile", "Please enter your mobile number.");
      return;
    }
    try {
      setIsSendingOtp(true);
      const response = await apiService.sendOtp(sanitizedMobile);
      const normalizedMobile = normalizeMobile(sanitizedMobile);
      const receivedOtp = extractOtpFromResponse(response);
      if (normalizedMobile === OTP_DEBUG_MOBILE && receivedOtp) {
        setDebugOtp(receivedOtp);
        setOtpDigits(receivedOtp.split(""));
      } else {
        setDebugOtp(null);
      }
      setOtpSent(true);
    } catch (error: any) {
      Alert.alert("Send OTP failed", error?.message || "Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const sanitizedMobile = mobile.trim();
    if (!sanitizedMobile || otpValue.length < OTP_LENGTH) {
      Alert.alert("Missing details", "Please enter all 6 OTP digits.");
      return;
    }
    try {
      setIsVerifyingOtp(true);
      const verifyResponse = await apiService.verifyOtp(
        sanitizedMobile,
        otpValue,
      );
      const token = extractAuthTokenFromResponse(verifyResponse);
      if (!token) {
        Alert.alert(
          "Login failed",
          "Token missing in verify response. Please contact support.",
        );
        return;
      }

      apiService.setAuthToken(token);
      const customerName = extractCustomerNameFromResponse(verifyResponse);
      setNameInStore(customerName);
      setMobileInStore(sanitizedMobile);
      setTokenInStore(token);
      setAuthenticated(true);
      router.replace("/(root)/(tabs)");
    } catch (error: any) {
      Alert.alert("Invalid OTP", error?.message || "Please try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const OTP_BOX_WIDTH = Math.floor((SCREEN_WIDTH - 40 - 48 - 50) / OTP_LENGTH);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#EEF4FF]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Blue Header ── */}
        <View className="bg-[#1A4FC4] pt-16 pb-2 items-center relative overflow-hidden">
          {/* Decorative blurred circles */}
          <View className="absolute top-6 right-6 w-28 h-28 rounded-full bg-[#3B6FE8]/40" />
          <View className="absolute top-16 right-16 w-16 h-16 rounded-full bg-[#5B8FFF]/30" />
          <View className="absolute bottom-10 left-4 w-20 h-20 rounded-full bg-[#3B6FE8]/25" />
          <View className="absolute top-8 left-10 w-10 h-10 rounded-full bg-white/10" />

          {/* White circle with image */}
          <View
            className="items-center justify-center rounded-full bg-white mb-6"
            style={{
              width: 140,
              height: 140,
              borderWidth: 6,
              borderColor: "rgba(255,255,255,0.35)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.25,
              shadowRadius: 16,
              elevation: 12,
            }}
          >
            <Image
              source={require("@/assets/images/login.png")}
              style={{ width: 90, height: 90 }}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* ── Wave SVG ── */}
        <View style={{ backgroundColor: "#1A4FC4", marginTop: -1 }}>
          <Svg
            width={SCREEN_WIDTH}
            height={70}
            viewBox={`0 0 ${SCREEN_WIDTH} 70`}
            preserveAspectRatio="none"
          >
            <Path
              d={`M0 0 C${SCREEN_WIDTH * 0.3} 70 ${SCREEN_WIDTH * 0.7} 0 ${SCREEN_WIDTH} 70 L${SCREEN_WIDTH} 70 L0 70 Z`}
              fill="#EEF4FF"
            />
          </Svg>
        </View>

        {/* ── White Body ── */}
        <View className="flex-1 bg-[#EEF4FF] px-6 pt-2 pb-10">
          {!otpSent ? (
            /* ── Step 1: Mobile Entry ── */
            <View>
              {/* Title block */}
              <View className="items-center mb-8">
                <Text className="text-[26px] font-extrabold text-[#1A3A8F] mb-2 text-center">
                  OTP Verification
                </Text>
                <Text className="text-[14px] text-[#7A90B8] text-center leading-5">
                  Enter your mobile number to{"\n"}receive a one time password
                </Text>
              </View>

              {/* Mobile Number label */}
              <Text className="text-[14px] font-bold text-[#1A4FC4] mb-2">
                Mobile Number
              </Text>

              {/* Input */}
              <View
                className="flex-row items-center bg-white rounded-2xl mb-3 overflow-hidden"
                style={{
                  borderWidth: 1.5,
                  borderColor: "#1A4FC4",
                  shadowColor: "#1A4FC4",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.08,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                {/* Dial code */}
                <View className="flex-row items-center px-4 py-4">
                  <Text className="text-[15px] font-bold text-[#1A3A8F]">
                    +91
                  </Text>
                  <View className="w-px h-5 bg-[#C8DEFA] ml-3" />
                </View>
                <TextInput
                  className="flex-1 py-4 px-3 text-[15px] font-medium text-[#1A3A8F]"
                  placeholder="9999999999"
                  placeholderTextColor="#B0C4E8"
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  value={mobile}
                  onChangeText={setMobile}
                  maxLength={15}
                />
              </View>

              {/* Secure info box */}
              <View className="bg-[#F0F8F4] rounded-xl p-3 mb-6 flex-row items-start border border-l-4 border-[#4CAF50]">
                <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
                <View className="flex-1 ml-3">
                  <Text className="text-[12px] font-bold text-[#1B5E20]">
                    Secure & Private
                  </Text>
                  <Text className="text-[12px] text-[#388E3C] mt-1">
                    We will send a 6-digit OTP to your mobile number
                  </Text>
                </View>
              </View>

              {/* Continue button */}
              <TouchableOpacity
                className={`bg-[#1A4FC4] rounded-2xl py-4 items-center justify-center flex-row ${isSendingOtp ? "opacity-55" : ""}`}
                style={{
                  shadowColor: "#1A4FC4",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.45,
                  shadowRadius: 14,
                  elevation: 8,
                }}
                onPress={handleSendOtp}
                disabled={isSendingOtp}
                activeOpacity={0.82}
              >
                {isSendingOtp ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={18} color="white" />
                    <Text className="text-white text-[16px] font-bold tracking-wide ml-2">
                      Send OTP
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Security priority text */}
              <Text className="text-center text-[12px] text-[#7A90B8] mt-4 font-medium">
                Your security is our priority
              </Text>

        

              <TouchableOpacity
                className="border border-[#1A4FC4] rounded-2xl py-4 items-center justify-center mt-3"
                onPress={() => setOtpSent(true)}
                activeOpacity={0.82}
              >
                <Text className="text-[#1A4FC4] text-[15px] font-bold tracking-wide">
                  I Already Have OTP
                </Text>
              </TouchableOpacity>

              {/* Sign up link */}
              <View className="flex-row justify-center mt-6">
                <Text className="text-[#7A90B8] text-[13px]">New here? </Text>
                <TouchableOpacity
                  onPress={() => router.replace("/sign-up")}
                  activeOpacity={0.7}
                >
                  <Text className="text-[#1A4FC4] text-[13px] font-extrabold">
                    Create Account
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* ── Step 2: OTP Entry ── */
            <View>
              {/* Title block */}
              <View className="items-center mb-8">
                <Text className="text-[26px] font-extrabold text-[#1A3A8F] mb-2 text-center">
                  Enter OTP
                </Text>
                <Text className="text-[14px] text-[#7A90B8] text-center leading-5">
                  We've sent a 6-digit code to{"\n"}
                  <Text className="text-[#1A4FC4] font-bold">{mobile}</Text>
                </Text>
              </View>

              {/* Locked number row */}
              <View
                className="flex-row items-center bg-white rounded-xl px-4 py-3 mb-6"
                style={{ borderWidth: 1, borderColor: "#C8DEFA" }}
              >
                <Ionicons name="call" size={15} color="#1A4FC4" />
                <Text className="flex-1 text-[14px] text-[#1A4FC4] font-semibold ml-2">
                  {mobile}
                </Text>
                <TouchableOpacity
                  onPress={handleChangeNumber}
                  activeOpacity={0.7}
                >
                  <Text className="text-[13px] text-[#F59E0B] font-bold">
                    Change
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Debug OTP banner */}
              {debugOtp ? (
                <View
                  className="bg-[#FFF7E6] rounded-xl px-4 py-3 mb-4"
                  style={{ borderWidth: 1, borderColor: "#FCD34D" }}
                >
                  <Text className="text-[12px] font-bold text-[#B45309] uppercase tracking-wide mb-1">
                    OTP for testing
                  </Text>
                  <Text className="text-[22px] font-extrabold text-[#1A3A8F] tracking-[3px]">
                    {debugOtp}
                  </Text>
                </View>
              ) : null}

              {/* OTP Digit Boxes */}
              <View className="flex-row justify-between mb-8">
                {otpDigits.map((digit, idx) => (
                  <TextInput
                    key={idx}
                    ref={(r) => {
                      otpRefs.current[idx] = r;
                    }}
                    style={{
                      width: OTP_BOX_WIDTH,
                      height: 58,
                      borderRadius: 14,
                      borderWidth: focusedOtp === idx ? 2 : 1.5,
                      borderColor:
                        digit || focusedOtp === idx ? "#1A4FC4" : "#C8DEFA",
                      backgroundColor: digit
                        ? "#EBF2FF"
                        : focusedOtp === idx
                          ? "#fff"
                          : "#F5F9FF",
                      fontSize: 24,
                      fontWeight: "800",
                      color: "#1A3A8F",
                      textAlign: "center",
                    }}
                    value={digit}
                    onChangeText={(v) => handleOtpChange(v, idx)}
                    onKeyPress={(e) => handleOtpKeyPress(e, idx)}
                    onFocus={() => setFocusedOtp(idx)}
                    onBlur={() => setFocusedOtp(null)}
                    keyboardType="number-pad"
                    maxLength={1}
                    textAlign="center"
                    selectionColor="#1A4FC4"
                    editable={!isVerifyingOtp}
                  />
                ))}
              </View>

              {/* Verify button */}
              <TouchableOpacity
                className={`bg-[#1A4FC4] rounded-2xl py-4 items-center justify-center flex-row ${
                  isVerifyingOtp || otpValue.length < OTP_LENGTH
                    ? "opacity-55"
                    : ""
                }`}
                style={{
                  shadowColor: "#1A4FC4",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.45,
                  shadowRadius: 14,
                  elevation: 8,
                }}
                onPress={handleVerifyOtp}
                disabled={isVerifyingOtp || otpValue.length < OTP_LENGTH}
                activeOpacity={0.82}
              >
                {isVerifyingOtp ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={18} color="white" />
                    <Text className="text-white text-[16px] font-bold tracking-wide ml-2">
                      Verify OTP
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Security priority text */}
              <Text className="text-center text-[12px] text-[#7A90B8] mt-4 font-medium">
                Your security is our priority
              </Text>

              {/* Feature cards */}
           

              {/* Resend */}
              <View className="flex-row justify-center mt-6">
                <Text className="text-[#7A90B8] text-[13px]">
                  Didn't receive the code?{" "}
                </Text>
                <TouchableOpacity
                  onPress={handleSendOtp}
                  activeOpacity={0.7}
                  disabled={isSendingOtp}
                >
                  <Text className="text-[#1A4FC4] text-[13px] font-extrabold">
                    {isSendingOtp ? "Sending…" : "Resend"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

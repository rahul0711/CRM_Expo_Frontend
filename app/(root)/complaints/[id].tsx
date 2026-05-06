import { Complaint, ComplaintThreadMessage, apiService } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function statusLabel(statusCode: number): string {
  return ["Open", "InProgress", "Resolved", "Closed"][statusCode] ?? "Open";
}

function ThreadBubble({ message }: { message: ComplaintThreadMessage }) {
  const isStaff = message.addedByType === "Staff";

  return (
    <View className={`mb-4 ${isStaff ? "items-start" : "items-end"}`}>
      <Text className="mb-1 text-[10px] text-[#7C8AA1]">{message.addedAt}</Text>
      <View
        className={`max-w-[86%] rounded-[14px] px-4 py-3 ${
          isStaff ? "bg-white" : "bg-[#1D67E0]"
        }`}
        style={isStaff ? { borderWidth: 1, borderColor: "#DCE4F2" } : undefined}
      >
        <Text
          className={`text-[12px] font-extrabold ${
            isStaff ? "text-[#23344E]" : "text-white"
          }`}
        >
          {message.addedBy}
        </Text>
        <Text
          className={`mt-2 text-[13px] leading-5 ${
            isStaff ? "text-[#445776]" : "text-white"
          }`}
        >
          {message.notes}
        </Text>
        {message.status ? (
          <Text
            className={`mt-2 text-[11px] font-bold ${
              isStaff ? "text-[#EF4444]" : "text-[#DCEBFF]"
            }`}
          >
            Status changed to {message.status}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export default function ComplaintThreadScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const token = useAuthStore((state) => state.token);
  const complaintId = Number(params.id);
  const inputAccessoryViewId = "complaint-message-accessory";

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [thread, setThread] = useState<ComplaintThreadMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!token || !Number.isFinite(complaintId)) return;
    apiService.setAuthToken(token);
    const response = await apiService.getComplaintDetail(complaintId);
    setComplaint(response.data.complaint);
    setThread(response.data.thread ?? []);
  }, [complaintId, token]);

  useEffect(() => {
    setLoading(true);
    loadDetail()
      .catch((error: any) => {
        Alert.alert(
          "Unable to load thread",
          error?.message || "Please try again.",
        );
      })
      .finally(() => setLoading(false));
  }, [loadDetail]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadDetail();
    } catch (error: any) {
      Alert.alert(
        "Unable to refresh thread",
        error?.message || "Please try again.",
      );
    } finally {
      setRefreshing(false);
    }
  }, [loadDetail]);

  const submitFollowup = async () => {
    const notes = message.trim();
    if (!notes) {
      Alert.alert("Empty message", "Please enter a follow-up message.");
      return;
    }
    if (!token || !Number.isFinite(complaintId)) {
      Alert.alert("Session expired", "Please sign in again.");
      return;
    }
    try {
      setSending(true);
      apiService.setAuthToken(token);
      await apiService.createComplaintFollowup(complaintId, { notes });
      setMessage("");
      Keyboard.dismiss();
      await loadDetail();
    } catch (error: any) {
      Alert.alert(
        "Unable to send message",
        error?.message || "Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  const complaintStatus = useMemo(
    () => (complaint ? statusLabel(complaint.statusCode) : "Open"),
    [complaint],
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F3F7FF]">
        <ActivityIndicator size="large" color="#1D67E0" />
      </View>
    );
  }

  if (!complaint) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F3F7FF] px-6">
        <Text className="text-center text-[16px] font-bold text-[#22324C]">
          Complaint not found.
        </Text>
      </View>
    );
  }

  return (
    // ✅ FIX 1: SafeAreaView wraps everything, edges bottom included
    <SafeAreaView className="flex-1 bg-[#F3F7FF]" edges={["top", "bottom"]}>
      {/*
       * ✅ FIX 2: KeyboardAvoidingView
       *   - iOS: behavior="padding" pushes the whole view up
       *   - Android: behavior="height" shrinks the view
       *   - keyboardVerticalOffset on iOS = header height (~56px) + status bar
       *     so the input bar lands just above the keyboard
       */}
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        {/* ── Header ── */}
        <View className="overflow-hidden bg-[#0F56DB] px-5 pb-5 pt-8">
          <View className="absolute -right-8 -top-6 h-24 w-24 rounded-full bg-[#2E74F1]/50" />
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.replace("/(root)/(tabs)/saved")}
              >
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <Text className="ml-4 text-[18px] font-extrabold text-white">
                Thread Details
              </Text>
            </View>
            <Ionicons name="ellipsis-vertical" size={18} color="#FFFFFF" />
          </View>
        </View>

        {/*
         * ✅ FIX 3: ScrollView is flex-1, so it fills the space between
         *   header and input bar. When KAV shrinks/pushes up, the ScrollView
         *   automatically gets shorter — keeping the input bar always visible.
         */}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          className="flex-1 bg-[#F3F7FF]"
          contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#1D67E0"
            />
          }
          // ✅ FIX 4: This allows tapping message area to dismiss keyboard
        >
          {/* ── Complaint summary card ── */}
          <View className="rounded-[18px] border border-[#F1B5B5] bg-[#FFF8F8] p-4">
            <View className="flex-row items-center justify-between">
              <View className="rounded-[6px] bg-[#FEE2E2] px-2 py-1">
                <Text className="text-[10px] font-extrabold text-[#DC2626]">
                  {complaintStatus}
                </Text>
              </View>
              <View className="rounded-[6px] bg-white px-2 py-1">
                <Text className="text-[10px] font-bold text-[#7A8AA4]">
                  #{complaint.id}
                </Text>
              </View>
            </View>

            <Text className="mt-3 text-[16px] font-extrabold text-[#16233C]">
              {complaint.subject}
            </Text>

            <View className="mt-3 flex-row justify-between">
              <View className="flex-1 pr-4">
                <Text className="text-[11px] font-bold uppercase text-[#7A8AA4]">
                  Service
                </Text>
                <Text className="mt-1 text-[12px] leading-5 text-[#445776]">
                  {complaint.serviceDetails?.trim() || "General complaint"}
                </Text>
              </View>
              <View>
                <Text className="text-[11px] font-bold uppercase text-[#7A8AA4]">
                  Priority
                </Text>
                <Text className="mt-1 text-[12px] font-bold text-[#DC2626]">
                  {complaint.priority}
                </Text>
              </View>
            </View>

            <View className="mt-3">
              <Text className="text-[11px] font-bold uppercase text-[#7A8AA4]">
                Description
              </Text>
              <Text className="mt-1 text-[12px] leading-5 text-[#445776]">
                {complaint.description}
              </Text>
            </View>
          </View>

          {/* ── Add message card ── */}
          <View className="mt-4 rounded-[16px] bg-white p-4">
            <Text className="text-[22px] font-extrabold text-[#1D67E0]">
              Add Message
            </Text>

            <TextInput
              className="mt-3 rounded-[12px] border border-[#93B7F7] bg-white px-3 py-3 text-[14px] leading-6 text-[#23344E]"
              placeholder="Describe the issue, provide more details..."
              placeholderTextColor="#8A97AD"
              value={message}
              onChangeText={setMessage}
              multiline
              textAlignVertical="top"
              inputAccessoryViewID={
                Platform.OS === "ios" ? inputAccessoryViewId : undefined
              }
              style={{ minHeight: 116, maxHeight: 180 }}
            />

            <View className="mt-3 flex-row items-center justify-between">
              <TouchableOpacity
                activeOpacity={0.8}
                className="mr-3 flex-1 flex-row items-center rounded-[10px] border border-[#D4DCEB] px-3 py-2"
                onPress={() =>
                  Alert.alert(
                    "Attachment coming soon",
                    "Follow-up attachment support is not wired yet.",
                  )
                }
              >
                <Ionicons name="attach" size={18} color="#1D67E0" />
                <Text className="ml-2 text-[14px] font-semibold text-[#263247]">
                  Choose File
                </Text>
                <Text className="ml-3 text-[13px] text-[#7A8AA4]">
                  No file chosen
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={`h-10 min-w-[86px] flex-row items-center justify-center rounded-[10px] bg-[#1D67E0] px-4 ${sending ? "opacity-60" : ""}`}
                activeOpacity={0.85}
                onPress={submitFollowup}
                disabled={sending}
              >
                {sending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="paper-plane" size={15} color="#FFFFFF" />
                    <Text className="ml-2 text-[18px] font-bold text-white">
                      Send
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Thread header ── */}
          <View className="mt-5 flex-row items-center">
            <Ionicons name="chatbubble-ellipses" size={14} color="#1F3B64" />
            <Text className="ml-2 text-[13px] font-extrabold text-[#1F3B64]">
              Thread ({thread.length} messages)
            </Text>
          </View>
          {/* ── Messages ── */}
          <View className="mt-4">
            {thread.length === 0 ? (
              <View className="rounded-[16px] bg-white p-4">
                <Text className="text-[13px] text-[#6D7D96]">
                  No thread messages yet.
                </Text>
              </View>
            ) : (
              thread.map((item) => (
                <ThreadBubble key={item.id} message={item} />
              ))
            )}
          </View>
        </ScrollView>

        {Platform.OS === "ios" ? (
          <InputAccessoryView nativeID={inputAccessoryViewId}>
            <View className="border-t border-[#D8E0EF] bg-white px-4 py-2">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <TouchableOpacity
                    activeOpacity={0.8}
                    className="mr-5"
                    onPress={() =>
                      Alert.alert(
                        "Attachment coming soon",
                        "Follow-up attachment support is not wired yet.",
                      )
                    }
                  >
                    <Ionicons name="attach" size={22} color="#1D67E0" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                      Alert.alert(
                        "Image picker coming soon",
                        "Image upload will be added in a future update.",
                      )
                    }
                  >
                    <Ionicons name="image-outline" size={22} color="#1D67E0" />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => Keyboard.dismiss()}
                >
                  <Text className="text-[20px] font-semibold text-[#1D67E0]">
                    Done
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </InputAccessoryView>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

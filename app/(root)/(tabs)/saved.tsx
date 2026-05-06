import { Complaint, apiService } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const STATUS_STYLES: Record<
  string,
  {
    border: string;
    badgeBg: string;
    badgeText: string;
    iconBg: string;
    iconColor: string;
    messageBg: string;
    messageText: string;
  }
> = {
  Open: {
    border: "#F87171",
    badgeBg: "#FEE2E2",
    badgeText: "#DC2626",
    iconBg: "#FEECEC",
    iconColor: "#EF4444",
    messageBg: "#FFF7ED",
    messageText: "#B45309",
  },
  Resolved: {
    border: "#22C55E",
    badgeBg: "#DCFCE7",
    badgeText: "#15803D",
    iconBg: "#ECFDF3",
    iconColor: "#16A34A",
    messageBg: "#EAF8EF",
    messageText: "#166534",
  },
  InProgress: {
    border: "#F59E0B",
    badgeBg: "#FEF3C7",
    badgeText: "#B45309",
    iconBg: "#FFF7E6",
    iconColor: "#D97706",
    messageBg: "#FFF7ED",
    messageText: "#B45309",
  },
  Closed: {
    border: "#94A3B8",
    badgeBg: "#E2E8F0",
    badgeText: "#475569",
    iconBg: "#F1F5F9",
    iconColor: "#64748B",
    messageBg: "#F8FAFC",
    messageText: "#475569",
  },
};

function statusLabel(statusCode: number): string {
  return ["Open", "InProgress", "Resolved", "Closed"][statusCode] ?? "Open";
}

function ComplaintCard({
  complaint,
  onPressThread,
}: {
  complaint: Complaint;
  onPressThread: (complaintId: number) => void;
}) {
  const label = statusLabel(complaint.statusCode);
  const styles = STATUS_STYLES[label] ?? STATUS_STYLES.Open;
  const metaDate = complaint.registeredAt.split(" ").slice(0, 1).join("");
  const subtext =
    complaint.serviceType && complaint.serviceDetails
      ? `${complaint.serviceType} | ${complaint.serviceDetails.trim()}`
      : complaint.description;
  const previewText =
    complaint.resolutionNotes?.trim() || complaint.description.trim();

  return (
    <View
      className="mb-5 rounded-[22px] bg-white p-4"
      style={{
        borderWidth: 1.5,
        borderColor: styles.border,
        shadowColor: "#123A84",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
        elevation: 5,
      }}
    >
      <View className="flex-row items-start justify-between">
        <View className="mr-3 flex-1 flex-row">
          <View
            className="h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: styles.iconBg }}
          >
            <Ionicons
              name={label === "Resolved" ? "document-text" : "globe-outline"}
              size={22}
              color={styles.iconColor}
            />
          </View>

          <View className="ml-3 flex-1">
            <Text className="text-[16px] font-extrabold text-[#16233C]">
              {complaint.subject}
            </Text>
            <Text className="mt-1 text-[11px] leading-4 text-[#7A8AA4]">
              {subtext}
            </Text>
          </View>
        </View>

        <View className="items-end">
          <View
            className="rounded-full px-3 py-1"
            style={{ backgroundColor: styles.badgeBg }}
          >
            <Text
              className="text-[10px] font-extrabold"
              style={{ color: styles.badgeText }}
            >
              {label}
            </Text>
          </View>
          <Text className="mt-4 text-[10px] text-[#8A97AD]">{metaDate}</Text>
        </View>
      </View>

      {previewText ? (
        <View
          className="mt-4 rounded-[14px] px-4 py-3"
          style={{ backgroundColor: styles.messageBg }}
        >
          <View className="flex-row items-start">
            <Ionicons
              name="chatbubble-ellipses"
              size={16}
              color={styles.messageText}
              style={{ marginTop: 1 }}
            />
            <Text
              className="ml-2 flex-1 text-[12px] leading-5"
              style={{ color: styles.messageText }}
              numberOfLines={3}
            >
              {previewText}
            </Text>
          </View>
        </View>
      ) : null}

      <View className="mt-4 flex-row items-center justify-between">
        <TouchableOpacity
          className="flex-row items-center rounded-[10px] border border-[#90B9FF] bg-[#F5F9FF] px-3 py-2"
          activeOpacity={0.85}
          onPress={() => onPressThread(complaint.id)}
        >
          <Ionicons name="chatbox-ellipses" size={14} color="#2563EB" />
          <Text className="ml-1.5 text-[12px] font-bold text-[#2563EB]">
            View Thread
          </Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} onPress={() => onPressThread(complaint.id)}>
          <Ionicons name="chevron-forward" size={20} color="#7A8AA4" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Saved() {
  const router = useRouter();
  const mobile = useAuthStore((state) => state.mobile);
  const token = useAuthStore((state) => state.token);
  const setComplaintServiceId = useAuthStore(
    (state) => state.setComplaintServiceId,
  );

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchComplaints = useCallback(async () => {
    if (!mobile || !token) {
      setComplaints([]);
      return;
    }

    apiService.setAuthToken(token);
    const response = await apiService.getComplaints(mobile);
    setComplaints(response.data ?? []);
  }, [mobile, token]);

  useEffect(() => {
    setLoading(true);
    fetchComplaints()
      .catch((error: any) => {
        Alert.alert(
          "Unable to load complaints",
          error?.message || "Please try again.",
        );
      })
      .finally(() => setLoading(false));
  }, [fetchComplaints]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchComplaints();
    } catch (error: any) {
      Alert.alert(
        "Unable to refresh complaints",
        error?.message || "Please try again.",
      );
    } finally {
      setRefreshing(false);
    }
  }, [fetchComplaints]);

  const openThread = (complaintId: number) => {
    router.push(`/(root)/complaints/${complaintId}`);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F3F7FF]">
        <ActivityIndicator size="large" color="#1D67E0" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#F3F7FF]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1D67E0"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View className="overflow-hidden bg-[#0F56DB] px-5 pb-5 pt-14">
          <View className="absolute -right-8 -top-6 h-24 w-24 rounded-full bg-[#2E74F1]/50" />
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              
              <Text className="ml-4 text-[18px] font-extrabold text-white">
                My Complaints
              </Text>
            </View>

            <TouchableOpacity
              className="h-9 w-9 items-center justify-center rounded-full bg-white/15"
              activeOpacity={0.85}
              onPress={() => {
                setComplaintServiceId(null);
                router.push("/(root)/(tabs)/profile");
              }}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View className="px-4 pt-4">
          <View className="mb-4 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Ionicons name="ellipse" size={8} color="#F59E0B" />
              <Text className="ml-2 text-[13px] font-bold text-[#33425B]">
                My Complaints
              </Text>
            </View>

            <TouchableOpacity
              className="flex-row items-center rounded-[8px] bg-[#2563EB] px-3 py-2"
              activeOpacity={0.85}
              onPress={() => {
                setComplaintServiceId(null);
                router.push("/(root)/(tabs)/profile");
              }}
            >
              <Ionicons name="add" size={14} color="#FFFFFF" />
              <Text className="ml-1 text-[11px] font-bold text-white">
                New Complaint
              </Text>
            </TouchableOpacity>
          </View>

          {complaints.length === 0 ? (
            <View className="items-center rounded-[24px] bg-white px-6 py-14">
              <Ionicons
                name="document-text-outline"
                size={34}
                color="#8AA0C4"
              />
              <Text className="mt-4 text-[18px] font-extrabold text-[#16233C]">
                No complaints found
              </Text>
              <Text className="mt-2 text-center text-[14px] leading-6 text-[#7587A2]">
                Your complaint history will appear here once you create one.
              </Text>
            </View>
          ) : (
            complaints.map((complaint) => (
              <ComplaintCard
                key={complaint.id}
                complaint={complaint}
                onPressThread={openThread}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

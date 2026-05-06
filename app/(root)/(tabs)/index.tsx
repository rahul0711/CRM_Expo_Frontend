import { Complaint, Service, apiService } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const PRIORITY_COLOR: Record<string, string> = {
  High: "#EF4444",
  Medium: "#F59E0B",
  Low: "#10B981",
};

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  Open: { bg: "#DBEAFE", text: "#1D4ED8" },
  InProgress: { bg: "#FEF3C7", text: "#B45309" },
  Resolved: { bg: "#D1FAE5", text: "#065F46" },
  Closed: { bg: "#F3F4F6", text: "#6B7280" },
};

function getStatusLabel(code: number): string {
  return ["Open", "InProgress", "Resolved", "Closed"][code] ?? "Unknown";
}

function StatCard({
  label,
  value,
  icon,
  accent,
  surface,
  onPress,
}: {
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  surface: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      className="w-[48.5%] rounded-[14px] border border-[#DCE6F8] p-3"
      style={{ backgroundColor: surface }}
    >
      <View
        className="mb-3 h-8 w-8 items-center justify-center rounded-[8px]"
        style={{ backgroundColor: `${accent}20` }}
      >
        <Ionicons name={icon} size={16} color={accent} />
      </View>
      <Text
        className="text-[28px] font-extrabold leading-[30px]"
        style={{ color: accent }}
      >
        {value}
      </Text>
      <Text className="mt-0.5 text-[10px] font-semibold text-[#4C6D97]">
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const name = useAuthStore((s) => s.name);
  const mobile = useAuthStore((s) => s.mobile);
  const logout = useAuthStore((s) => s.logout);

  const [services, setServices] = useState<Service[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [svcRes, cmpRes] = await Promise.all([
        apiService.getServices(mobile),
        apiService.getComplaints(mobile),
      ]);
      setServices(svcRes.data ?? []);
      setComplaints(cmpRes.data ?? []);
    } catch (e: any) {
      setError(e?.message || "Failed to load data");
    }
  }, [mobile]);

  useEffect(() => {
    setLoading(true);
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  const handleLogout = useCallback(() => {
    logout();
    router.replace("/(auth)/sign-in");
  }, [logout, router]);

  const totalServices = services.length;
  const expiredServices = services.filter((s) => s.status === "Expired").length;
  const dueSoon = services.filter(
    (s) => s.daysLeft <= 30 && s.status !== "Expired",
  ).length;
  const openComplaints = complaints.filter((c) => c.statusCode === 0).length;

  const statCards = [
    {
      label: "Total Services",
      value: totalServices,
      icon: "server-outline" as const,
      accent: "#1A4FC4",
      surface: "#EAF1FF",
      onPress: () => router.push("/(root)/(tabs)/search"),
    },
    {
      label: "Expired",
      value: expiredServices,
      icon: "close-circle-outline" as const,
      accent: "#E24A4A",
      surface: "#FFE9E8",
      onPress: () => router.push("/(root)/(tabs)/search"),
    },
    {
      label: "Due in 30 Days",
      value: dueSoon,
      icon: "time-outline" as const,
      accent: "#D99208",
      surface: "#FFF4D6",
      onPress: () => router.push("/(root)/(tabs)/search"),
    },
    {
      label: "Open Complaints",
      value: openComplaints,
      icon: "chatbubble-ellipses-outline" as const,
      accent: "#0F9F6E",
      surface: "#DCF8EC",
    },
  ];

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F3F7FF]">
        <ActivityIndicator size="large" color="#1A4FC4" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-[#F3F7FF]"
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#1A4FC4"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View className="bg-[#0B4FCB] px-4 pb-5 pt-14">
        <View className="flex-row items-center justify-between">
          <Text className="ml-4 text-[20px] font-extrabold text-white">
            {name || "Customer"}
          </Text>

          <TouchableOpacity
            className="flex-row items-center rounded-[8px] border border-white/30 bg-white/15 px-2.5 py-1.5"
            activeOpacity={0.85}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={13} color="#FFFFFF" />
            <Text className="ml-1.5 text-[11px] font-bold text-white">
              Logout
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {error ? (
        <View className="mx-5 mt-4 flex-row items-center rounded-2xl border border-[#F5B5B5] bg-[#FFEAEA] px-4 py-3">
          <Ionicons name="alert-circle-outline" size={18} color="#D92D20" />
          <Text className="ml-2 flex-1 text-[13px] text-[#B42318]">
            {error}
          </Text>
        </View>
      ) : null}

      <View className="px-4 pt-4">
        <View className="flex-row flex-wrap justify-between gap-y-4">
          {statCards.map((card) => (
            <StatCard
              key={card.label}
              label={card.label}
              value={card.value}
              icon={card.icon}
              accent={card.accent}
              surface={card.surface}
              onPress={card.onPress}
            />
          ))}
        </View>
      </View>

      <View className="mt-8 px-5">
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Text className="text-[22px] font-extrabold text-[#10233F]">
              Recent Complaints
            </Text>
            <Text className="mt-1 text-[13px] text-[#6B88AE]">
              Track your latest support requests
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push("/(root)/(tabs)/search")}
          >
            <Text className="text-[13px] font-bold text-[#1A4FC4]">
              View All
            </Text>
          </TouchableOpacity>
        </View>

        {complaints.length === 0 ? (
          <View className="items-center rounded-[28px] bg-white px-6 py-12">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-[#EEF4FF]">
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={28}
                color="#8AABCF"
              />
            </View>
            <Text className="mt-4 text-[16px] font-bold text-[#10233F]">
              No complaints yet
            </Text>
            <Text className="mt-2 text-center text-[13px] leading-5 text-[#7D97BA]">
              Your support history will appear here once you raise a complaint.
            </Text>
          </View>
        ) : (
          complaints.slice(0, 5).map((c) => {
            const statusLabel = getStatusLabel(c.statusCode);
            const statusColor = STATUS_COLOR[statusLabel] ?? STATUS_COLOR.Open;
            const priorityColor = PRIORITY_COLOR[c.priority] ?? "#8AABCF";

            return (
              <TouchableOpacity
                key={c.id}
                activeOpacity={0.88}
                onPress={() => router.push(`/(root)/complaints/${c.id}`)}
                className="mb-3 rounded-[24px] bg-white p-4"
                style={{
                  shadowColor: "#123A84",
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.08,
                  shadowRadius: 12,
                  elevation: 4,
                }}
              >
                <View className="flex-row items-start justify-between gap-3">
                  <Text
                    className="flex-1 text-[15px] font-bold leading-5 text-[#10233F]"
                    numberOfLines={2}
                  >
                    {c.subject}
                  </Text>
                  <View
                    className="rounded-full px-3 py-1"
                    style={{ backgroundColor: statusColor.bg }}
                  >
                    <Text
                      className="text-[11px] font-bold"
                      style={{ color: statusColor.text }}
                    >
                      {statusLabel}
                    </Text>
                  </View>
                </View>

                <View className="mt-4 flex-row flex-wrap gap-2">
                  <View className="flex-row items-center rounded-full bg-[#F5F8FF] px-3 py-2">
                    <Ionicons
                      name={c.serviceType ? "server-outline" : "remove-outline"}
                      size={12}
                      color={c.serviceType ? "#5377A8" : "#8AABCF"}
                    />
                    <Text
                      className="ml-1.5 max-w-[140px] text-[12px] font-medium"
                      numberOfLines={1}
                      style={{ color: c.serviceType ? "#456A9A" : "#8AABCF" }}
                    >
                      {c.serviceType || "No service"}
                    </Text>
                  </View>

                  <View className="flex-row items-center rounded-full bg-[#FFF8EA] px-3 py-2">
                    <View
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: priorityColor }}
                    />
                    <Text
                      className="ml-1.5 text-[12px] font-semibold"
                      style={{ color: priorityColor }}
                    >
                      {c.priority}
                    </Text>
                  </View>

                  <View className="flex-row items-center rounded-full bg-[#F5F8FF] px-3 py-2">
                    <Ionicons
                      name="calendar-outline"
                      size={12}
                      color="#5377A8"
                    />
                    <Text className="ml-1.5 text-[12px] font-medium text-[#456A9A]">
                      {c.registeredAt.split(" ")[0]}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      <TouchableOpacity
        className="mx-5 mt-6 flex-row items-center justify-center rounded-[22px] bg-[#1A4FC4] py-4"
        activeOpacity={0.88}
        onPress={() => router.push("/(root)/(tabs)/profile")}
        style={{
          shadowColor: "#1A4FC4",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.28,
          shadowRadius: 18,
          elevation: 8,
        }}
      >
        <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
        <Text className="ml-2 text-[16px] font-extrabold text-white">
          New Complaint
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

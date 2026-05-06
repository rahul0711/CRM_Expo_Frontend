import { Service, apiService } from "@/services/api";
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
    progress: string;
    messageBg: string;
    messageText: string;
    accent: string;
  }
> = {
  Active: {
    border: "#11A861",
    badgeBg: "#0DAA5B",
    badgeText: "#FFFFFF",
    progress: "#12A150",
    messageBg: "#EAF8EF",
    messageText: "#0E7A42",
    accent: "#146D3A",
  },
  DueSoon: {
    border: "#FDBA08",
    badgeBg: "#FDE68A",
    badgeText: "#7C5200",
    progress: "#FFC107",
    messageBg: "#FFF7DD",
    messageText: "#7C5200",
    accent: "#B7791F",
  },
  Expired: {
    border: "#EF4444",
    badgeBg: "#FEE2E2",
    badgeText: "#B91C1C",
    progress: "#EF4444",
    messageBg: "#FEECEC",
    messageText: "#B91C1C",
    accent: "#B91C1C",
  },
};

function parseServiceDate(value: string | null): Date | null {
  if (!value) return null;
  const months: Record<string, number> = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };
  const match = value.trim().match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (!match) return null;
  const [, dayText, monthText, yearText] = match;
  const month = months[monthText];
  if (month === undefined) return null;
  return new Date(Number(yearText), month, Number(dayText));
}

function getPeriodUsedPercent(service: Service): number {
  const registerDate = parseServiceDate(service.registerDate);
  const expiryDate = parseServiceDate(service.expiryDate);
  if (!registerDate || !expiryDate) {
    return service.status === "Expired" ? 100 : 0;
  }

  const totalDays = Math.max(
    1,
    Math.round((expiryDate.getTime() - registerDate.getTime()) / 86400000),
  );
  const usedDays = totalDays - Math.max(service.daysLeft, 0);
  const percent = Math.round((usedDays / totalDays) * 100);
  return Math.max(0, Math.min(100, percent));
}

function formatAmount(amount: number): string {
  return `Rs ${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

function ServiceCard({
  service,
  onReportIssue,
}: {
  service: Service;
  onReportIssue: (service: Service) => void;
}) {
  const styles = STATUS_STYLES[service.status] ?? STATUS_STYLES.Active;
  const periodUsed = getPeriodUsedPercent(service);
  const statusLabel =
    service.status === "DueSoon"
      ? `Due in ${service.daysLeft} days`
      : service.status === "Expired"
        ? "Expired"
        : "Active";
  const message =
    service.status === "DueSoon"
      ? "Service expiring soon. Please contact us to renew."
      : service.status === "Expired"
        ? "Service has expired. Please contact us for renewal."
        : "Service is active.";

  return (
    <View
      className="mb-6 rounded-[28px] bg-white p-4"
      style={{
        borderTopWidth: 6,
        borderTopColor: styles.border,
        shadowColor: "#163C85",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 6,
      }}
    >
      <View className="flex-row items-start justify-between">
        <View className="mr-3 flex-1 flex-row">
          <View className="h-[86px] w-[86px] items-center justify-center rounded-[22px] bg-[#EEF4FF]">
            <Ionicons name="server-outline" size={40} color="#1D67E0" />
          </View>
          <View className="ml-4 flex-1">
            <Text className="text-[18px] font-extrabold text-[#172641]">
              {service.serviceType}
            </Text>
            <View
              className="mt-3 self-start rounded-full px-3 py-1.5"
              style={{ backgroundColor: styles.badgeBg }}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name={
                    service.status === "Active"
                      ? "checkmark-circle"
                      : service.status === "Expired"
                        ? "alert-circle"
                        : "time"
                  }
                  size={16}
                  color={styles.badgeText}
                />
                <Text
                  className="ml-2 text-[12px] font-bold"
                  style={{ color: styles.badgeText }}
                >
                  {statusLabel}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="items-end">
          <Text className="text-[18px] font-extrabold text-[#1D67E0]">
            {formatAmount(service.amount)}
          </Text>
          <Text className="mt-1 text-[12px] text-[#6D7D96]">
            Service Amount
          </Text>
         
        </View>
      </View>

      <View className="mt-5 rounded-[16px] border border-[#DCE4F2] px-4 py-4">
        <View className="flex-row items-center">
          <Ionicons name="information-circle" size={22} color="#6D7D96" />
          <Text className="ml-3 flex-1 text-[14px] text-[#33425B]">
            <Text className="font-extrabold text-[#273750]">
              Service Details:{" "}
            </Text>
            {service.serviceDetails.trim()}
          </Text>
        </View>
      </View>

      <View className="mt-4 flex-row flex-wrap justify-between gap-y-3">
        <View className="w-[48%] rounded-[18px] bg-[#F7F9FD] px-4 py-3">
          <Text className="text-[11px] font-medium uppercase text-[#6D7D96]">
            Registered
          </Text>
          <Text className="mt-1 text-[13px] font-extrabold text-[#24354E]">
            {service.registerDate}
          </Text>
        </View>
        <View className="w-[48%] rounded-[18px] bg-[#FFF9EB] px-4 py-3">
          <Text className="text-[11px] font-medium uppercase text-[#6D7D96]">
            Expiry Date
          </Text>
          <Text className="mt-1 text-[13px] font-extrabold text-[#ED9B00]">
            {service.expiryDate}
          </Text>
        </View>
        <View className="w-[48%] rounded-[18px] bg-[#F2FAFF] px-4 py-3">
          <Text className="text-[11px] font-medium uppercase text-[#6D7D96]">
            Last Renewal
          </Text>
          <Text className="mt-1 text-[13px] font-extrabold text-[#1BA4E8]">
            {service.lastRenewalDate || "Not renewed yet"}
          </Text>
        </View>
        <View className="w-[48%] rounded-[18px] bg-[#F7F9FD] px-4 py-3">
          <Text className="text-[11px] font-medium uppercase text-[#6D7D96]">
            Days Left
          </Text>
          <Text className="mt-1 text-[13px] font-extrabold text-[#ED9B00]">
            {service.daysLeft} days
          </Text>
        </View>
      </View>

      <View className="mt-5">
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-[14px] text-[#445776]">
            Service Period Used
          </Text>
          <Text className="text-[14px] text-[#445776]">{periodUsed}%</Text>
        </View>
        <View className="h-3 rounded-full bg-[#EEF2F7]">
          <View
            className="h-3 rounded-full"
            style={{
              width: `${periodUsed}%`,
              backgroundColor: styles.progress,
            }}
          />
        </View>
      </View>

      <View
        className="mt-5 rounded-[18px] px-4 py-4"
        style={{ backgroundColor: styles.messageBg }}
      >
        <View className="flex-row items-center">
          <Ionicons
            name={
              service.status === "Active" ? "checkmark-circle" : "alert-circle"
            }
            size={22}
            color={styles.messageText}
          />
          <Text
            className="ml-3 flex-1 text-[14px]"
            style={{ color: styles.messageText }}
          >
            {message}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        className="mt-5 flex-row items-center justify-center rounded-[18px] border py-4"
        style={{ borderColor: "#FF4B4B" }}
        activeOpacity={0.85}
        onPress={() => onReportIssue(service)}
      >
        <Ionicons name="alert-circle" size={22} color="#FF3B3B" />
        <Text className="ml-2 text-[16px] font-extrabold text-[#FF3B3B]">
          Report Issue
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function Search() {
  const router = useRouter();
  const mobile = useAuthStore((state) => state.mobile);
  const token = useAuthStore((state) => state.token);
  const setComplaintServiceId = useAuthStore(
    (state) => state.setComplaintServiceId,
  );

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchServices = useCallback(async () => {
    if (!mobile || !token) {
      setServices([]);
      return;
    }

    apiService.setAuthToken(token);
    const response = await apiService.getServices(mobile);
    setServices(response.data ?? []);
  }, [mobile, token]);

  useEffect(() => {
    setLoading(true);
    fetchServices()
      .catch((error: any) => {
        Alert.alert(
          "Unable to load services",
          error?.message || "Please try again.",
        );
      })
      .finally(() => setLoading(false));
  }, [fetchServices]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchServices();
    } catch (error: any) {
      Alert.alert(
        "Unable to refresh services",
        error?.message || "Please try again.",
      );
    } finally {
      setRefreshing(false);
    }
  }, [fetchServices]);

  const totalServices = services.length;
  const expiredServices = services.filter(
    (item) => item.status === "Expired",
  ).length;
  const dueSoonServices = services.filter(
    (item) => item.status === "DueSoon",
  ).length;

  const handleReportIssue = (service: Service) => {
    setComplaintServiceId(service.id);
    router.push("/(root)/(tabs)/profile");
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
        <View className="overflow-hidden  bg-[#0F56DB] px-5 pb-5 pt-14">
          <View className="absolute -right-8  h-18 w-24 rounded-full bg-[#2E74F1]/50" />
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
         
              <Text className="ml-4 text-[20px] font-extrabold text-white">
                My Services
              </Text>
            </View>
            <TouchableOpacity
              className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
              activeOpacity={0.85}
              onPress={() => {
                setComplaintServiceId(null);
                router.push("/(root)/(tabs)/profile");
              }}
              style={{
                shadowColor: "#1D67E0",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.2,
                shadowRadius: 18,
                elevation: 5,
              }}
            >
              <Ionicons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View className="px-5 pt-5">
          <View className="mb-6 flex-row justify-between gap-2">
            {/* Total */}
            <View
              className="flex-1 flex-row items-center rounded-2xl bg-white px-3 py-3"
              style={{
                borderWidth: 1,
                borderColor: "#D8E6FF",
                shadowColor: "#1D67E0",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.07,
                shadowRadius: 6,
                elevation: 2,
              }}
            >
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4FF]">
                <Ionicons name="server-outline" size={18} color="#1D67E0" />
              </View>
              <View className="ml-2.5">
                <Text className="text-[10px] font-semibold text-[#6C7B93] mt-1.5">
                  Total
                </Text>
                <Text className="text-[18px] font-black text-[#1D67E0] leading-5">
                  {totalServices}
                </Text>
              </View>
            </View>

            {/* Expired */}
            <View
              className="flex-1 flex-row items-center rounded-2xl bg-white px-3 py-3"
              style={{
                borderWidth: 1,
                borderColor: "#FFD1D1",
                shadowColor: "#E53935",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.07,
                shadowRadius: 6,
                elevation: 2,
              }}
            >
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#FFE8E8]">
                <Ionicons name="alert-circle" size={18} color="#E53935" />
              </View>
              <View className="ml-2.5">
                  <Text className="text-[10px] font-semibold text-[#6C7B93] mt-1.5">
                  Expired
                </Text>
                <Text className="text-[18px] font-black text-[#E53935] leading-5">
                  {expiredServices}
                </Text>
              
              </View>
            </View>

            {/* Due Soon */}
            <View
              className="flex-1 flex-row items-center rounded-2xl bg-white px-3 py-3"
              style={{
                borderWidth: 1,
                borderColor: "#FFE0A6",
                shadowColor: "#FF9800",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.07,
                shadowRadius: 6,
                elevation: 2,
              }}
            >
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#FFF3D5]">
                <Ionicons name="time" size={18} color="#FF9800" />
              </View>
              <View className="ml-2.5">
                      <Text className="text-[10px] font-semibold text-[#6C7B93] mt-0.5">
                  Due Soon
                </Text>
                <Text className="text-[18px] font-black text-[#FF9800] leading-5">
                  {dueSoonServices}
                </Text>
          
              </View>
            </View>
          </View>

          {services.length === 0 ? (
            <View className="items-center rounded-[28px] bg-white px-6 py-14">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-[#EEF4FF]">
                <Ionicons name="server-outline" size={28} color="#8AA0C4" />
              </View>
              <Text className="mt-4 text-[18px] font-extrabold text-[#16233C]">
                No services found
              </Text>
              <Text className="mt-2 text-center text-[14px] leading-6 text-[#7587A2]">
                Your active and upcoming services will appear here.
              </Text>
            </View>
          ) : (
            services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onReportIssue={handleReportIssue}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

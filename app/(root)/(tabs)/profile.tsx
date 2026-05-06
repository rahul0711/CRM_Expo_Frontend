import { apiService, Service } from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const PRIORITIES = [
  { label: "Low", value: 1 },
  { label: "Medium", value: 2 },
  { label: "High", value: 3 },
];

type PickerType = "service" | "priority" | null;

export default function Profile() {
  const router = useRouter();
  const mobile = useAuthStore((state) => state.mobile);
  const token = useAuthStore((state) => state.token);
  const complaintServiceId = useAuthStore((state) => state.complaintServiceId);
  const setComplaintServiceId = useAuthStore(
    (state) => state.setComplaintServiceId,
  );

  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(2);
  const [pickerType, setPickerType] = useState<PickerType>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token || !mobile) {
      setServicesLoading(false);
      return;
    }

    apiService.setAuthToken(token);
    setServicesLoading(true);

    apiService
      .getServices(mobile)
      .then((response) => setServices(response.data ?? []))
      .catch((error: any) => {
        Alert.alert(
          "Unable to load services",
          error?.message || "Please try again.",
        );
      })
      .finally(() => setServicesLoading(false));
  }, [mobile, token]);

  useEffect(() => {
    if (complaintServiceId !== null) {
      setServiceId(complaintServiceId);
    }
  }, [complaintServiceId]);

  const selectedServiceLabel = useMemo(() => {
    if (serviceId === null) {
      return "General Complaint (not service specific)";
    }

    const selectedService = services.find((item) => item.id === serviceId);
    if (!selectedService) {
      return "Select related service";
    }

    return `${selectedService.serviceType} - ${selectedService.serviceDetails}`;
  }, [serviceId, services]);

  const selectedPriorityLabel =
    PRIORITIES.find((item) => item.value === priority)?.label ?? "Medium";

  const resetForm = () => {
    setServiceId(null);
    setSubject("");
    setDescription("");
    setPriority(2);
    setComplaintServiceId(null);
  };

  const handleSubmit = async () => {
    const trimmedSubject = subject.trim();
    const trimmedDescription = description.trim();

    if (!trimmedSubject) {
      Alert.alert("Missing subject", "Please enter a complaint subject.");
      return;
    }

    if (!trimmedDescription) {
      Alert.alert(
        "Missing description",
        "Please describe the issue before submitting.",
      );
      return;
    }

    if (!token) {
      Alert.alert("Session expired", "Please sign in again.");
      return;
    }

    try {
      setIsSubmitting(true);
      apiService.setAuthToken(token);
      await apiService.createComplaint({
        serviceId,
        subject: trimmedSubject,
        description: trimmedDescription,
        priority,
      });
      Alert.alert("Complaint submitted", "Your complaint has been registered.");
      resetForm();
    } catch (error: any) {
      Alert.alert(
        "Submit failed",
        error?.message || "Unable to submit complaint.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const pickerOptions =
    pickerType === "priority"
      ? PRIORITIES.map((item) => ({
          key: String(item.value),
          title: item.label,
          subtitle:
            item.value === 3
              ? "Critical issue that needs fast attention"
              : item.value === 2
                ? "Important issue with moderate urgency"
                : "Minor issue or general request",
          onPress: () => {
            setPriority(item.value);
            setPickerType(null);
          },
        }))
      : [
          {
            key: "general",
            title: "General Complaint (not service specific)",
            subtitle: "Submit without linking to a service",
            onPress: () => {
              setServiceId(null);
              setPickerType(null);
            },
          },
          ...services.map((item) => ({
            key: String(item.id),
            title: item.serviceType,
            subtitle: item.serviceDetails,
            onPress: () => {
              setServiceId(item.id);
              setPickerType(null);
            },
          })),
        ];

  return (
    <View className="flex-1 bg-[#EEF4FF]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View className=" bg-[#0F56DB] px-5 pb-8 pt-14">
          <View className="absolute -right-12 bottom-10 h-44 w-44 rounded-full bg-[#2E74F1]" />
          <View className="absolute left-20 top-6 h-20 w-20 rounded-full bg-white/10" />

          <View className="flex-row items-center justify-between">
            <Text className="ml-4 text-[20px] font-extrabold text-white">
              Register Complaint
            </Text>
          </View>
        </View>

        <View className="-mt-2 px-5">
          <View className="mb-6 flex-row items-center justify-center px-5 pt-7">
            <View className="items-center">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-[#0F56DB]">
                <Ionicons name="document-text-outline" size={28} color="#FFFFFF" />
              </View>
              <Text className="mt-3 text-[14px] font-bold text-[#0F56DB]">
                Complaint Details
              </Text>
            </View>

            <View className="mx-4 mt-[-22px] h-[2px] flex-1 border-t-2 border-dashed border-[#C5D4EE]" />

            <View className="items-center">
              <View className="h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4DDEA] bg-white">
                <Ionicons name="checkmark" size={28} color="#97A3B6" />
              </View>
              <Text className="mt-3 text-[14px] font-semibold text-[#77839A]">
                Review & Submit
              </Text>
            </View>
          </View>

          <View
            className="rounded-[28px] bg-white px-4 pb-6 pt-5"
            style={{
              shadowColor: "#17459E",
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.08,
              shadowRadius: 18,
              elevation: 8,
            }}
          >
            <Text className="text-[14px] font-semibold text-[#7484A0]">
              Mobile Number
            </Text>
            <Text className="mt-1 text-[16px] font-bold text-[#1B2740]">
              {mobile || "Not available"}
            </Text>

            <View className="mt-7">
              <Text className="text-[17px] font-bold text-[#1D2942]">
                Related Service{" "}
                <Text className="font-medium text-[#7D8AA2]">(optional)</Text>
              </Text>
              <TouchableOpacity
                className="mt-4 flex-row items-center rounded-[18px] border border-[#D8E2F1] bg-white px-4 py-4"
                activeOpacity={0.8}
                onPress={() => setPickerType("service")}
                disabled={servicesLoading}
              >
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F6FF]">
                  {servicesLoading ? (
                    <ActivityIndicator size="small" color="#0F56DB" />
                  ) : (
                    <Ionicons name="briefcase-outline" size={24} color="#0F56DB" />
                  )}
                </View>
                <View className="ml-4 flex-1">
                  <Text
                    className="text-[15px] font-semibold leading-6 text-[#1F2C45]"
                    numberOfLines={2}
                  >
                    {selectedServiceLabel}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={24} color="#77839A" />
              </TouchableOpacity>
            </View>

            <View className="mt-8">
              <Text className="text-[17px] font-bold text-[#1D2942]">
                Subject
              </Text>
              <View className="mt-4 flex-row items-center rounded-[18px] border border-[#D8E2F1] bg-white px-4 py-4">
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F6FF]">
                  <Ionicons name="reader-outline" size={24} color="#0F56DB" />
                </View>
                <TextInput
                  className="ml-4 flex-1 text-[15px] font-medium text-[#1F2C45]"
                  placeholder="Brief summary of the issue"
                  placeholderTextColor="#98A4BA"
                  value={subject}
                  onChangeText={setSubject}
                  maxLength={120}
                />
              </View>
            </View>

            <View className="mt-8">
              <Text className="text-[17px] font-bold text-[#1D2942]">
                Priority
              </Text>
              <TouchableOpacity
                className="mt-4 flex-row items-center rounded-[18px] border border-[#D8E2F1] bg-white px-4 py-4"
                activeOpacity={0.8}
                onPress={() => setPickerType("priority")}
              >
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F6FF]">
                  <Ionicons name="flag-outline" size={24} color="#0F56DB" />
                </View>
                <Text className="ml-4 flex-1 text-[15px] font-semibold text-[#1F2C45]">
                  {selectedPriorityLabel}
                </Text>
                <Ionicons name="chevron-down" size={24} color="#77839A" />
              </TouchableOpacity>
            </View>

            <View className="mt-8">
              <Text className="text-[17px] font-bold text-[#1D2942]">
                Description
              </Text>
              <View className="mt-4 rounded-[18px] border border-[#D8E2F1] bg-white px-4 py-4">
                <View className="flex-row">
                  <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F6FF]">
                    <Ionicons name="reorder-four-outline" size={24} color="#0F56DB" />
                  </View>
                  <TextInput
                    className="ml-4 flex-1 text-[15px] font-medium leading-7 text-[#1F2C45]"
                    placeholder="Describe the issue in detail - what happened, when it started, what you expected..."
                    placeholderTextColor="#98A4BA"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    textAlignVertical="top"
                    maxLength={1000}
                    style={{ minHeight: 180 }}
                  />
                </View>
                <Text className="mt-4 self-end text-[13px] text-[#7D8AA2]">
                  {description.length}/1000
                </Text>
              </View>
            </View>

            <View className="mt-8">
              <Text className="text-[17px] font-bold text-[#1D2942]">
                Attachment{" "}
                <Text className="font-medium text-[#7D8AA2]">(optional)</Text>
              </Text>
              <TouchableOpacity
                className="mt-4 flex-row items-center rounded-[18px] border border-[#D8E2F1] bg-white px-4 py-4"
                activeOpacity={0.8}
                onPress={() =>
                  Alert.alert(
                    "Attachment coming soon",
                    "File upload UI is shown here, but upload support is not added yet.",
                  )
                }
              >
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#F1F6FF]">
                  <Ionicons name="attach-outline" size={24} color="#0F56DB" />
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-[15px] font-semibold text-[#1F2C45]">
                    Choose File
                  </Text>
                  <Text className="mt-1 text-[13px] text-[#7D8AA2]">
                    PDF, Image, Word, Excel (Max 10MB)
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#77839A" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              className={`mt-8 flex-row items-center justify-center rounded-[18px] bg-[#0F56DB] py-4 ${
                isSubmitting ? "opacity-60" : ""
              }`}
              activeOpacity={0.88}
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={{
                shadowColor: "#0F56DB",
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.25,
                shadowRadius: 18,
                elevation: 7,
              }}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="paper-plane-outline" size={22} color="#FFFFFF" />
                  <Text className="ml-3 text-[16px] font-extrabold text-white">
                    Submit Complaint
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-4 items-center justify-center rounded-[18px] border-2 border-[#0F56DB] py-4"
              activeOpacity={0.85}
              onPress={resetForm}
            >
              <Text className="text-[16px] font-bold text-[#0F56DB]">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={pickerType !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerType(null)}
      >
        <View className="flex-1 justify-end bg-black/35 px-4 pb-6">
          <View className="max-h-[70%] rounded-[28px] bg-white px-4 pb-4 pt-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-[18px] font-extrabold text-[#1D2942]">
                {pickerType === "priority"
                  ? "Select Priority"
                  : "Select Related Service"}
              </Text>
              <TouchableOpacity
                className="h-10 w-10 items-center justify-center rounded-full bg-[#F1F6FF]"
                onPress={() => setPickerType(null)}
              >
                <Ionicons name="close" size={20} color="#1D2942" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {pickerOptions.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  className="mb-3 rounded-[18px] border border-[#D8E2F1] px-4 py-4"
                  activeOpacity={0.82}
                  onPress={option.onPress}
                >
                  <Text className="text-[15px] font-bold text-[#1F2C45]">
                    {option.title}
                  </Text>
                  <Text className="mt-1 text-[13px] leading-5 text-[#7D8AA2]">
                    {option.subtitle}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

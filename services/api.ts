import axios from "axios";

const api = axios.create({
  baseURL: "https://crm.scriptindia.in",
  headers: {
    "Content-Type": "application/json",
  },
});

let authToken = "";

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export interface OtpApiResponse {
  message?: string;
  success?: boolean;
  otp?: string;
  name?: string;
  token?: string;
  accessToken?: string;
  jwt?: string;
  [key: string]: unknown;
}

export const extractAuthTokenFromResponse = (response: any): string | null => {
  const candidates = [
    response?.token,
    response?.accessToken,
    response?.jwt,
    response?.data?.token,
    response?.data?.accessToken,
    response?.data?.jwt,
    response?.result?.token,
    response?.result?.accessToken,
    response?.payload?.token,
    response?.payload?.accessToken,
  ];

  const token = candidates.find(
    (candidate) => typeof candidate === "string" && candidate.trim().length > 0,
  );

  return token ? token.trim() : null;
};

export const extractCustomerNameFromResponse = (response: any): string => {
  const candidates = [
    response?.name,
    response?.customerName,
    response?.data?.name,
    response?.data?.customerName,
    response?.result?.name,
    response?.payload?.name,
  ];

  const name = candidates.find(
    (candidate) => typeof candidate === "string" && candidate.trim().length > 0,
  );

  return name ? name.trim() : "";
};

export interface Service {
  id: number;
  serviceType: string;
  serviceDetails: string;
  registerDate: string;
  expiryDate: string;
  lastRenewalDate: string | null;
  amount: number;
  status: string;
  daysLeft: number;
}

export interface Complaint {
  id: number;
  subject: string;
  description: string;
  status: string;
  statusCode: number;
  priority: string;
  registeredAt: string;
  serviceType: string | null;
  serviceDetails: string | null;
  resolutionNotes: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
  attachmentFile: string | null;
  threadCount: number;
}

export interface ComplaintThreadMessage {
  id: number;
  addedBy: string;
  addedByType: string;
  notes: string;
  status: string | null;
  attachFile: string | null;
  addedAt: string;
}

export interface ServicesApiResponse {
  success: boolean;
  data: Service[];
  error: string | null;
}

export interface ComplaintsApiResponse {
  success: boolean;
  data: Complaint[];
  error: string | null;
}

export interface ComplaintDetailApiResponse {
  success: boolean;
  data: {
    complaint: Complaint;
    thread: ComplaintThreadMessage[];
  };
  error: string | null;
}

export interface CreateComplaintPayload {
  serviceId: number | null;
  subject: string;
  description: string;
  priority: number;
}

export interface BasicApiResponse {
  success?: boolean;
  message?: string;
  error?: string | null;
  [key: string]: unknown;
}

export interface ComplaintFollowupPayload {
  notes: string;
}

export const apiService = {
  setAuthToken(token: string) {
    authToken = token;
  },

  clearAuthToken() {
    authToken = "";
  },

  async getServices(mobile: string): Promise<ServicesApiResponse> {
    try {
      const { data } = await api.get("/api/customer/services", {
        params: { mobile },
      });
      return data;
    } catch (error: any) {
      if (error?.response?.data) {
        throw new Error(
          error.response.data.message ||
            error.response.data.error ||
            "Failed to load services",
        );
      }
      throw new Error("Failed to load services");
    }
  },

  async getComplaints(
    mobile: string,
    statusCode?: number,
  ): Promise<ComplaintsApiResponse> {
    try {
      const params: Record<string, any> = { mobile };
      if (statusCode !== undefined) params.statusCode = statusCode;
      const { data } = await api.get("/api/customer/complaints", { params });
      return data;
    } catch (error: any) {
      if (error?.response?.data) {
        throw new Error(
          error.response.data.message ||
            error.response.data.error ||
            "Failed to load complaints",
        );
      }
      throw new Error("Failed to load complaints");
    }
  },

  async createComplaint(
    payload: CreateComplaintPayload,
  ): Promise<BasicApiResponse> {
    try {
      const { data } = await api.post("/api/customer/complaints", payload);
      return data ?? { success: true, message: "Complaint created successfully" };
    } catch (error: any) {
      if (error?.response?.data) {
        throw new Error(
          error.response.data.message ||
            error.response.data.error ||
            "Failed to create complaint",
        );
      }
      throw new Error("Failed to create complaint");
    }
  },

  async getComplaintDetail(
    complaintId: number,
  ): Promise<ComplaintDetailApiResponse> {
    try {
      const { data } = await api.get(`/api/customer/complaints/${complaintId}`);
      return data;
    } catch (error: any) {
      if (error?.response?.data) {
        throw new Error(
          error.response.data.message ||
            error.response.data.error ||
            "Failed to load complaint details",
        );
      }
      throw new Error("Failed to load complaint details");
    }
  },

  async createComplaintFollowup(
    complaintId: number,
    payload: ComplaintFollowupPayload,
  ): Promise<BasicApiResponse> {
    try {
      const { data } = await api.post(
        `/api/customer/complaints/${complaintId}/followup`,
        payload,
      );
      return data ?? { success: true, message: "Follow-up added successfully" };
    } catch (error: any) {
      if (error?.response?.data) {
        throw new Error(
          error.response.data.message ||
            error.response.data.error ||
            "Failed to add follow-up",
        );
      }
      throw new Error("Failed to add follow-up");
    }
  },

  async sendOtp(mobile: string): Promise<OtpApiResponse> {
    try {
      const { data } = await api.post("/api/customer/send-otp", { mobile });
      return data ?? { success: true };
    } catch (error: any) {
      if (error?.response?.data) {
        const serverMessage =
          error.response.data.message ||
          error.response.data.error ||
          "Failed to send OTP";
        throw new Error(serverMessage);
      }
      throw new Error("Failed to send OTP");
    }
  },

  async verifyOtp(mobile: string, otp: string): Promise<OtpApiResponse> {
    try {
      const { data } = await api.post("/api/customer/verify-otp", {
        mobile,
        otp,
      });
      return data ?? { success: true };
    } catch (error: any) {
      if (error?.response?.data) {
        const serverMessage =
          error.response.data.message ||
          error.response.data.error ||
          "Invalid OTP";
        throw new Error(serverMessage);
      }
      throw new Error("Invalid OTP");
    }
  },
};

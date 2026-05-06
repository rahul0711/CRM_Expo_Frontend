import { create } from "zustand";

interface AuthState {
  name: string;
  mobile: string;
  token: string;
  isAuthenticated: boolean;
  complaintServiceId: number | null;
  setName: (name: string) => void;
  setMobile: (mobile: string) => void;
  setToken: (token: string) => void;
  setAuthenticated: (value: boolean) => void;
  setComplaintServiceId: (serviceId: number | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  name: "",
  mobile: "",
  token: "",
  isAuthenticated: false,
  complaintServiceId: null,
  setName: (name) => set({ name }),
  setMobile: (mobile) => set({ mobile }),
  setToken: (token) => set({ token }),
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  setComplaintServiceId: (serviceId) => set({ complaintServiceId: serviceId }),
  logout: () =>
    set({
      name: "",
      mobile: "",
      token: "",
      isAuthenticated: false,
      complaintServiceId: null,
    }),
}));

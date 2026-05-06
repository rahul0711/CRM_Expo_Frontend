export interface User {
  userId: number;
  userCompanyRightsId: number;
  companyId: number | null;          // some APIs send 0/nullable; keep nullable-safe
  name: string | null;
  address: string | null;
  contactNo: string | null;
  emailId: string | null;
  userName: string;
  password: string | null;           // present in payloads; avoid storing on client after login
  userType: "1" | "2" | "3" | string; // keep string union flexible until fully known
  isActive: boolean | null | number; // API may return 0/1 or null
  entryDate: string | null;          // ISO string or server date string
  entryBy: number | null;
  updateDate: string | null;
  updateBy: number | null;

  oldPassword: string | null;
  newPassword: string | null;
  confirmNewPassword: string | null;

  errorMessage: string | null;

  hfCompanyId: number | null;
  companyIds: number[] | null;

  // Unknown shapes in sample — keep broad until API docs clarify
  listCompany: unknown[] | null;
  listAdmin: unknown[] | null;

  companyName: string | null;
}

export interface InOutEntry {
  employeeName: string;
  logDate: string;          // "YYYY-MM-DD HH:mm:ss"
  employeeCardNo: string;
  attendanceDate: string;   // "YYYY-MM-DD"
}

export interface Employee {
  employeeId: number;
  parentCompanyId: number;
  branchId: number;
  companyId: number;
  userId: number;

  parentCompanyName: string | null;
  branchName: string | null;
  companyName: string | null;

  employeeCardNo: string | null;
  employeeDeviceCode: string | null;
  employeeName: string;
  employeeGuardian: string | null;
  relation: string | null;

  dateOfBirth: string | null;
  currentAddress: string | null;
  permanentAddress: string | null;

  mobileNo: string | null;
  phoneNoHome: string | null;
  email: string | null;

  bloodGroup: string | null;
  gender: string | null;
  nationality: string | null;
  religion: string | null;
  maritalStatus: string | null;
  qualification: string | null;

  dateOfJoining: string | null;
  adharCardNo: string | null;
  panCardNo: string | null;
  uanNo: string | null;
  pfNo: string | null;
  pfAccountNo: string | null;
  pfJoinDate: string | null;
  restrictedPF: string | null;
  zeroPension: string | null;

  esicNo: string | null;
  esicApplicable: string | null;
  ptApplicable: string | null;

  bankName: string | null;
  bankBranch: string | null;
  bankAccountNo: string | null;
  ifscCode: string | null;

  dateOfResign: string | null;
  resignReason: string | null;
  password: string | null;

  departmentId: number | null;
  designationId: number | null;
  shiftGroupId: number | null;
  shiftId: number | null;

  departmentName: string | null;
  designationName: string | null;
  shiftGroupName: string | null;
  shiftName: string | null;
  weekOffDay: string | null;

  employeeType: string | null;
  payType: string | null;
  remarks: string | null;

  entryDate: string | null;
  entryBy: number | null;
  updateDate: string | null;
  updateBy: number | null;

  isActive: boolean | number | null;   // API may send 0/1 or null
  userType: string | null;
  isApproved: boolean | number | null;

  qrCode: string | null;

  listDesignation: unknown[] | null;
  listShiftGroup: unknown[] | null;
  listShift: unknown[] | null;
  listEmployee: unknown[] | null;
  listBranch: unknown[] | null;

  deviceLogId: number;
  deviceIp: string | null;
  logDate: string | null;
  processStatus: string | null;
  portNo: string | null;
  inOutFlag: string | null;
  attendanceDate: string | null;
  inTime?: string;
  outTime?: string;
}
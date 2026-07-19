export type OvertimeStatus = "Approved" | "Pending" | "Rejected";

export type OvertimeType =
  | "Compensatory Off"
  | "Overtime Pay"
  | "Both";

export interface OvertimeEntry {
  id: number;
  date: string;
  shift: string;
  punchIn: string;
  punchOut: string;
  otHours: string;
}

export interface OvertimeRequest {
  id: number;
  fromDate: string;
  toDate: string;
  requestType: OvertimeType;
  totalRequestedHours: string;
  totalApprovedHours: string;
  submittedDate: string;
  status: OvertimeStatus;
  remarks: string;
  entries?: OvertimeEntry[];
}
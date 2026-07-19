import api from "../api/api";

import type { OvertimeRequest } from "../types/overtime";

export interface OvertimeApiEntry {
  id?: number;
  date: string;
  shift: string;
  punch_in: string;
  punch_out: string;
  ot_hours: string;
}

export interface OvertimeApiRequest {
  id: number;
  from_date: string;
  to_date: string;
  request_type:
    | "Compensatory Off"
    | "Overtime Pay"
    | "Both";
  total_requested_hours: string;
  total_approved_hours: string;
  submitted_date: string;
  status: "Approved" | "Pending" | "Rejected";
  remarks: string;
  entries: OvertimeApiEntry[];
}

export interface PaginatedResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: OvertimeApiRequest[];
}

export interface CreateOvertimePayload {
  from_date: string;
  to_date: string;
  request_type:
    | "Compensatory Off"
    | "Overtime Pay"
    | "Both";
  total_requested_hours: string;
  remarks: string;
  entries: OvertimeApiEntry[];
}

export const getOvertimeRequests = async (
  page = 1,
  fromDate?: string,
  status?: string,
  requestType?: string,
) => {
  const params: Record<string, string | number> = {
    page,
  };

  if (fromDate) {
    params.from_date = fromDate;
  }

  if (status && status !== "All") {
    params.status = status;
  }

  if (
    requestType &&
    requestType !== "All"
  ) {
    params.request_type = requestType;
  }

  const response =
    await api.get<PaginatedResponse>(
      "overtime-requests/",
      {
        params,
      },
    );

  return response.data;
};

export const getOvertimeRequestById =
  async (id: number) => {
    const response =
      await api.get<OvertimeApiRequest>(
        `overtime-requests/${id}/`,
      );

    return response.data;
  };

export const createOvertimeRequest =
  async (
    payload: CreateOvertimePayload,
  ) => {
    const response =
      await api.post<OvertimeApiRequest>(
        "overtime-requests/",
        payload,
      );

    return response.data;
  };

export const updateOvertimeRequest =
  async (
    id: number,
    payload: Partial<CreateOvertimePayload>,
  ) => {
    const response =
      await api.patch<OvertimeApiRequest>(
        `overtime-requests/${id}/`,
        payload,
      );

    return response.data;
  };

export const deleteOvertimeRequest =
  async (id: number) => {
    await api.delete(
      `overtime-requests/${id}/`,
    );
  };

export const apiRequestToFrontend = (
  request: OvertimeApiRequest,
): OvertimeRequest => ({
  id: request.id,
  fromDate: request.from_date,
  toDate: request.to_date,
  requestType: request.request_type,
  totalRequestedHours:
    request.total_requested_hours,
  totalApprovedHours:
    request.total_approved_hours,
  submittedDate:
    request.submitted_date,
  status: request.status,
  remarks: request.remarks,

  entries: request.entries.map(
    (entry) => ({
      id: entry.id ?? Date.now(),
      date: entry.date,
      shift: entry.shift,
      punchIn: entry.punch_in,
      punchOut: entry.punch_out,
      otHours: entry.ot_hours,
    }),
  ),
});
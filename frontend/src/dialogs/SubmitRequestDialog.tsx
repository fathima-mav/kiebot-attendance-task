import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import dayjs, { type Dayjs } from "dayjs";

import {
  calculateOT,
  minutesToTime,
  timeToTotalMinutes,
} from "../utils/calculateOT";

import type {
  OvertimeEntry,
  OvertimeRequest,
  OvertimeType,
} from "../types/overtime";
import type {
  CreateOvertimePayload,
} from "../services/overtimeService";
interface SubmitRequestDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (
    request: CreateOvertimePayload,
  ) => Promise<void>;
  onRequestTypeChange?: (
    type: OvertimeType,
  ) => void;
}

const createEntry = (
  date: Dayjs,
  index: number,
): OvertimeEntry => ({
  id: Date.now() + index,
  date: date.format("YYYY-MM-DD"),
  shift: "Morning",
  punchIn: "10:00",
  punchOut: "20:00",
  otHours: "02:00",
});

const SubmitRequestDialog = ({
  open,
  onClose,
  onSubmit,
  onRequestTypeChange,
}: SubmitRequestDialogProps) => {
  const [requestType, setRequestType] =
    useState<OvertimeType>("Compensatory Off");

  const [fromDate, setFromDate] =
    useState<Dayjs | null>(dayjs());

  const [toDate, setToDate] =
    useState<Dayjs | null>(dayjs());

  const [entries, setEntries] = useState<OvertimeEntry[]>([
    createEntry(dayjs(), 0),
  ]);

  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState(false);
  const [formError, setFormError] = useState("");

  const generateEntries = (
    startDate: Dayjs | null,
    endDate: Dayjs | null,
  ) => {
    if (
      !startDate ||
      !endDate ||
      endDate.isBefore(startDate, "day")
    ) {
      setEntries([]);
      return;
    }

    const generatedEntries: OvertimeEntry[] = [];

    let currentDate = startDate.startOf("day");
    let index = 0;

    while (
      currentDate.isBefore(endDate, "day") ||
      currentDate.isSame(endDate, "day")
    ) {
      generatedEntries.push(
        createEntry(currentDate, index),
      );

      currentDate = currentDate.add(1, "day");
      index += 1;
    }

    setEntries(generatedEntries);
  };

  useEffect(() => {
    if (open) {
      generateEntries(fromDate, toDate);
    }
  }, [open, fromDate, toDate]);

  const totalOTHours = useMemo(() => {
    const totalMinutes = entries.reduce(
      (total, entry) =>
        total + timeToTotalMinutes(entry.otHours),
      0,
    );

    return minutesToTime(totalMinutes);
  }, [entries]);

  const handleRequestTypeChange = (
    type: OvertimeType,
  ) => {
    setRequestType(type);
    onRequestTypeChange?.(type);
  };

  const updateEntry = (
    id: number,
    field: keyof OvertimeEntry,
    value: string,
  ) => {
    setEntries((previousEntries) =>
      previousEntries.map((entry) => {
        if (entry.id !== id) {
          return entry;
        }

        const updatedEntry: OvertimeEntry = {
          ...entry,
          [field]: value,
        };

        if (
          field === "punchIn" ||
          field === "punchOut"
        ) {
          updatedEntry.otHours = calculateOT(
            updatedEntry.punchIn,
            updatedEntry.punchOut,
          );
        }

        return updatedEntry;
      }),
    );
  };

  const removeEntry = (id: number) => {
    setEntries((previousEntries) =>
      previousEntries.filter(
        (entry) => entry.id !== id,
      ),
    );
  };

  const resetForm = () => {
    const today = dayjs();

    setRequestType("Compensatory Off");
    onRequestTypeChange?.("Compensatory Off");

    setFromDate(today);
    setToDate(today);
    setEntries([createEntry(today, 0)]);

    setRemarks("");
    setRemarksError(false);
    setFormError("");
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    const trimmedRemarks = remarks.trim();

    setFormError("");
    setRemarksError(false);

    if (!fromDate || !toDate) {
      setFormError(
        "Please select From Date and To Date.",
      );
      return;
    }

    if (toDate.isBefore(fromDate, "day")) {
      setFormError(
        "To Date cannot be before From Date.",
      );
      return;
    }

    if (entries.length === 0) {
      setFormError(
        "At least one overtime row is required.",
      );
      return;
    }

    if (!trimmedRemarks) {
      setRemarksError(true);
      setFormError("Remarks are mandatory.");
      return;
    }

    const newRequest: CreateOvertimePayload = {
  from_date: fromDate.format("YYYY-MM-DD"),
  to_date: toDate.format("YYYY-MM-DD"),
  request_type: requestType,
  total_requested_hours: totalOTHours,
  remarks: trimmedRemarks,

  entries: entries.map((entry) => ({
    date: entry.date,
    shift: entry.shift,
    punch_in: `${entry.punchIn}:00`,
    punch_out: `${entry.punchOut}:00`,
    ot_hours: entry.otHours,
  })),
};

try {
  await onSubmit(newRequest);
  resetForm();
  onClose();
} catch {
  setFormError(
    "Request save ചെയ്യാൻ കഴിഞ്ഞില്ല. Backend server check ചെയ്യുക.",
  );
}

    
  };

  return (
    <>
      {/* Grey overlay only inside the overtime application page */}
      <Box
        onClick={handleCancel}
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 20,
          bgcolor: "rgba(54, 54, 54, 0.48)",
          opacity: open ? 1 : 0,
          visibility: open ? "visible" : "hidden",
          pointerEvents: open ? "auto" : "none",
          transition:
            "opacity 250ms ease, visibility 250ms ease",
        }}
      />

      {/* Custom offcanvas */}
      <Box
        role="dialog"
        aria-modal="true"
        aria-label="New overtime request"
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,

          width: {
            xs: "100%",
            sm: "88%",
            md: "62%",
          },

          maxWidth: 900,
          bgcolor: "#ffffff",
          zIndex: 21,

          display: "flex",
          flexDirection: "column",
          overflow: "hidden",

          boxShadow: "-8px 0 25px rgba(0,0,0,0.18)",

          transform: open
            ? "translateX(0)"
            : "translateX(100%)",

          visibility: open ? "visible" : "hidden",
          pointerEvents: open ? "auto" : "none",

          transition:
            "transform 280ms ease, visibility 280ms ease",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            height: 58,
            px: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 700,
              color: "#182033",
            }}
          >
            New Request
          </Typography>

          <IconButton
            size="small"
            onClick={handleCancel}
            aria-label="Close overtime form"
            sx={{ color: "#687386" }}
          >
            <CloseRoundedIcon sx={{ fontSize: 19 }} />
          </IconButton>
        </Box>

        <Divider />

        {/* Form content */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            px: 2,
            py: 2,
          }}
        >
          {formError && (
            <Alert
              severity="error"
              sx={{
                mb: 1.5,
                py: 0,
                fontSize: 12,
              }}
              onClose={() => setFormError("")}
            >
              {formError}
            </Alert>
          )}

          {/* Radio buttons and balance */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 165px",
              },
              gap: 2,
              alignItems: "center",
              mb: 1.5,
            }}
          >
            <RadioGroup
              row
              value={requestType}
              onChange={(event) =>
                handleRequestTypeChange(
                  event.target.value as OvertimeType,
                )
              }
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(3, 1fr)",
                },
                gap: 0.5,
              }}
            >
              <FormControlLabel
                value="Compensatory Off"
                control={
                  <Radio
                    size="small"
                    sx={{ p: 0.5, mr: 0.5 }}
                  />
                }
                label="Compensatory Off"
                sx={radioLabelStyle}
              />

              <FormControlLabel
                value="Overtime Pay"
                control={
                  <Radio
                    size="small"
                    sx={{ p: 0.5, mr: 0.5 }}
                  />
                }
                label="Overtime Pay"
                sx={radioLabelStyle}
              />

              <FormControlLabel
                value="Both"
                control={
                  <Radio
                    size="small"
                    sx={{ p: 0.5, mr: 0.5 }}
                  />
                }
                label="Both"
                sx={radioLabelStyle}
              />
            </RadioGroup>

            <Box
              sx={{
                height: 38,
                bgcolor: "#f3f7fb",
                border: "1px solid #dce6ef",
                borderRadius: 1,
                px: 1.2,

                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  color: "#687386",
                }}
              >
                Balance -{" "}
                <Box
                  component="span"
                  sx={{
                    fontWeight: 700,
                    color: "#1f2937",
                  }}
                >
                  8 hrs
                </Box>
              </Typography>

              <InfoOutlinedIcon
                sx={{
                  fontSize: 17,
                  color: "#263244",
                }}
              />
            </Box>
          </Box>

          {/* Date range */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr 1fr",
              },
              gap: 1,
              mb: 1.5,
            }}
          >
            <Box>
              <Typography sx={fieldLabelStyle}>
                From Date
              </Typography>

              <DatePicker
                value={fromDate}
                format="DD-MM-YYYY"
                onChange={(value) => {
                  setFromDate(value);

                  if (
                    value &&
                    toDate?.isBefore(value, "day")
                  ) {
                    setToDate(value);
                  }
                }}
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    sx: compactInputStyle,
                  },
                }}
              />
            </Box>

            <Box>
              <Typography sx={fieldLabelStyle}>
                To Date
              </Typography>

              <DatePicker
                value={toDate}
                format="DD-MM-YYYY"
                onChange={setToDate}
                minDate={fromDate ?? undefined}
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    sx: compactInputStyle,
                  },
                }}
              />
            </Box>
          </Box>

          {/* Dynamic rows */}
          <Box
            sx={{
              bgcolor: "#f1f6fa",
              borderRadius: 1,
              px: 1.5,
              pt: 1.5,
              pb: 1.25,
            }}
          >
            {entries.map((entry, index) => (
              <Box
                key={entry.id}
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    md: "1.05fr 1fr 1fr 1fr 1fr 38px",
                  },
                  gap: 1,
                  alignItems: "end",
                  pb: 1.3,
                  mb: 1.3,

                  borderBottom:
                    index === entries.length - 1
                      ? "none"
                      : "1px solid #dbe3ea",
                }}
              >
                <Box>
                  <Typography sx={fieldLabelStyle}>
                    Date
                  </Typography>

                  <TextField
                    size="small"
                    type="date"
                    value={entry.date}
                    onChange={(event) =>
                      updateEntry(
                        entry.id,
                        "date",
                        event.target.value,
                      )
                    }
                    fullWidth
                    sx={compactInputStyle}
                  />
                </Box>

                <Box>
                  <Typography sx={fieldLabelStyle}>
                    Shift
                  </Typography>

                  <TextField
                    select
                    size="small"
                    value={entry.shift}
                    onChange={(event) =>
                      updateEntry(
                        entry.id,
                        "shift",
                        event.target.value,
                      )
                    }
                    fullWidth
                    sx={compactInputStyle}
                  >
                    <MenuItem value="Morning">
                      Morning
                    </MenuItem>

                    <MenuItem value="Evening">
                      Evening
                    </MenuItem>

                    <MenuItem value="Night">
                      Night
                    </MenuItem>
                  </TextField>
                </Box>

                <Box>
                  <Typography sx={fieldLabelStyle}>
                    Punch In
                  </Typography>

                  <TextField
                    size="small"
                    type="time"
                    value={entry.punchIn}
                    onChange={(event) =>
                      updateEntry(
                        entry.id,
                        "punchIn",
                        event.target.value,
                      )
                    }
                    fullWidth
                    sx={compactInputStyle}
                  />
                </Box>

                <Box>
                  <Typography sx={fieldLabelStyle}>
                    Punch Out
                  </Typography>

                  <TextField
                    size="small"
                    type="time"
                    value={entry.punchOut}
                    onChange={(event) =>
                      updateEntry(
                        entry.id,
                        "punchOut",
                        event.target.value,
                      )
                    }
                    fullWidth
                    sx={compactInputStyle}
                  />
                </Box>

               <Box>
  <Typography sx={fieldLabelStyle}>
    OT Hours
  </Typography>

 <TextField
  size="small"
  type="time"
  value={entry.otHours}
  InputProps={{
    readOnly: true,
  }}
  fullWidth
  sx={{
    ...compactInputStyle,

    "& input": {
      cursor: "pointer",
    },

    "& input::-webkit-calendar-picker-indicator": {
      cursor: "pointer",
      opacity: 1,
    },
  }}
/>
</Box>

<IconButton
  aria-label="Remove overtime row"
  onClick={() => removeEntry(entry.id)}
  disabled={entries.length <= 1}
  sx={{
    width: 34,
    height: 34,
    mb: 0.1,

    border: "1px solid #174996",
    borderRadius: 1,
    color: "#174996",
    bgcolor: "#ffffff",

    "&:hover": {
      bgcolor: "#eef4ff",
      borderColor: "#174996",
    },

    "&.Mui-disabled": {
      color: "#9ca9b8",
      borderColor: "#9ca9b8",
      bgcolor: "#f4f7f9",
    },
  }}
>
  <RemoveRoundedIcon
    sx={{ fontSize: 18 }}
  />
</IconButton>
              </Box>
            ))}

            {/* Total and remarks */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "120px 1fr",
                },
                gap: 1,
                alignItems: "start",
              }}
            >
              <Box>
                <Typography sx={fieldLabelStyle}>
                  Total OT Hours
                </Typography>

               <TextField
  size="small"
  type="time"
  value={totalOTHours}
  InputProps={{
    readOnly: true,
  }}
  fullWidth
  sx={{
    ...compactInputStyle,

    "& input": {
      cursor: "pointer",
    },

    "& input::-webkit-calendar-picker-indicator": {
      cursor: "pointer",
      opacity: 1,
    },
  }}
/>
              </Box>

              <Box>
                <Typography sx={fieldLabelStyle}>
                  Remarks{" "}
                  <Box
                    component="span"
                    sx={{ color: "#ef4444" }}
                  >
                    *
                  </Box>
                </Typography>

                <TextField
                  size="small"
                  value={remarks}
                  onChange={(event) => {
                    setRemarks(event.target.value);

                    if (event.target.value.trim()) {
                      setRemarksError(false);
                      setFormError("");
                    }
                  }}
                  error={remarksError}
                  placeholder="Enter"
                  fullWidth
                  sx={compactInputStyle}
                />

                {remarksError && (
                  <Typography
                    sx={{
                      color: "error.main",
                      fontSize: 10,
                      mt: 0.3,
                    }}
                  >
                    Remarks are mandatory.
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        </Box>

        <Divider />

        {/* Footer */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            bgcolor: "#ffffff",

            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 1,

            flexShrink: 0,
          }}
        >
          <Button
            variant="outlined"
            onClick={handleCancel}
            sx={{
              height: 38,
              borderColor: "#c8d2df",
              color: "#455268",
              borderRadius: 1,
              fontSize: 12,
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{
              height: 38,
              bgcolor: "#173f87",
              borderRadius: 1,
              fontSize: 12,
              textTransform: "none",
              fontWeight: 600,
              boxShadow: "none",

              "&:hover": {
                bgcolor: "#123571",
                boxShadow: "none",
              },
            }}
          >
            Submit
          </Button>
        </Box>
      </Box>
    </>
  );
};

const radioLabelStyle = {
  m: 0,

  "& .MuiFormControlLabel-label": {
    fontSize: 11,
    fontWeight: 500,
    color: "#253044",
    whiteSpace: "nowrap",
  },
};

const fieldLabelStyle = {
  mb: 0.45,
  fontSize: 10.5,
  color: "#40506a",
};

const compactInputStyle = {
  "& .MuiInputBase-root": {
    height: 36,
    bgcolor: "#ffffff",
    fontSize: 12,
  },

  "& .MuiOutlinedInput-input": {
    py: 0.8,
  },
};

export default SubmitRequestDialog;
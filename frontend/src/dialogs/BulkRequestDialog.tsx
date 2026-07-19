import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import dayjs, { type Dayjs } from "dayjs";

import { useState } from "react";

import type { OvertimeType } from "../types/overtime";

interface BulkRequestDialogProps {
  open: boolean;
  onClose: () => void;
}

const BulkRequestDialog = ({
  open,
  onClose,
}: BulkRequestDialogProps) => {
  const [requestType, setRequestType] =
    useState<OvertimeType>("Compensatory Off");

  const [fromDate, setFromDate] =
    useState<Dayjs | null>(dayjs());

  const [toDate, setToDate] =
    useState<Dayjs | null>(dayjs());

  const [remarks, setRemarks] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [error, setError] = useState("");

  const resetForm = () => {
    setRequestType("Compensatory Off");
    setFromDate(dayjs());
    setToDate(dayjs());
    setRemarks("");
    setSelectedFile(null);
    setError("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = () => {
    setError("");

    if (!fromDate || !toDate) {
      setError(
        "Please select From Date and To Date.",
      );
      return;
    }

    if (toDate.isBefore(fromDate, "day")) {
      setError(
        "To Date cannot be before From Date.",
      );
      return;
    }

    if (!selectedFile) {
      setError(
        "Please select an Excel or CSV file.",
      );
      return;
    }

    if (!remarks.trim()) {
      setError("Remarks are mandatory.");
      return;
    }

    console.log({
      requestType,
      fromDate: fromDate.format("YYYY-MM-DD"),
      toDate: toDate.format("YYYY-MM-DD"),
      file: selectedFile,
      remarks,
    });

    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 2,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontSize: 16,
          fontWeight: 700,
          color: "#202b42",
        }}
      >
        Bulk Overtime Request
      </DialogTitle>

      <DialogContent
        sx={{
          pt: 2,
        }}
      >
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              fontSize: 12,
            }}
          >
            {error}
          </Alert>
        )}

        <Typography sx={labelStyle}>
          Overtime Type
        </Typography>

        <RadioGroup
          row
          value={requestType}
          onChange={(event) =>
            setRequestType(
              event.target.value as OvertimeType,
            )
          }
          sx={{
            mb: 2,
            gap: 1,
          }}
        >
          <FormControlLabel
            value="Compensatory Off"
            control={<Radio size="small" />}
            label="Compensatory Off"
          />

          <FormControlLabel
            value="Overtime Pay"
            control={<Radio size="small" />}
            label="Overtime Pay"
          />

          <FormControlLabel
            value="Both"
            control={<Radio size="small" />}
            label="Both"
          />
        </RadioGroup>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box>
            <Typography sx={labelStyle}>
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
                },
              }}
            />
          </Box>

          <Box>
            <Typography sx={labelStyle}>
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
                },
              }}
            />
          </Box>
        </Box>

        <Typography sx={labelStyle}>
          Upload Excel / CSV
        </Typography>

        <Button
          component="label"
          variant="outlined"
          fullWidth
          sx={{
            height: 42,
            mb: 1,
            textTransform: "none",
            borderStyle: "dashed",
          }}
        >
          Choose File

          <input
            hidden
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(event) => {
              const file =
                event.target.files?.[0] ?? null;

              setSelectedFile(file);
            }}
          />
        </Button>

        <Typography
          sx={{
            mb: 2,
            fontSize: 12,
            color: selectedFile
              ? "#1f2937"
              : "#7b8794",
          }}
        >
          {selectedFile
            ? selectedFile.name
            : "No file selected"}
        </Typography>

        <Typography sx={labelStyle}>
          Remarks *
        </Typography>

        <TextField
          value={remarks}
          onChange={(event) =>
            setRemarks(event.target.value)
          }
          placeholder="Enter remarks"
          multiline
          minRows={3}
          fullWidth
          size="small"
        />
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 2.5,
          gap: 1,
        }}
      >
        <Button
          variant="outlined"
          onClick={handleClose}
          sx={{
            minWidth: 110,
            textTransform: "none",
          }}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSubmit}
          sx={{
            minWidth: 110,
            bgcolor: "#173f87",
            textTransform: "none",

            "&:hover": {
              bgcolor: "#123571",
            },
          }}
        >
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const labelStyle = {
  mb: 0.6,
  fontSize: 11,
  fontWeight: 600,
  color: "#40506a",
};

export default BulkRequestDialog;
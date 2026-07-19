import { Box, Button } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

import type { Dayjs } from "dayjs";

interface DateFilterProps {
  fromDate: Dayjs | null;
  toDate: Dayjs | null;
  onFromDateChange: (date: Dayjs | null) => void;
  onToDateChange: (date: Dayjs | null) => void;
  onReset: () => void;
}

const DateFilter = ({
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  onReset,
}: DateFilterProps) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        flexWrap: "wrap",
      }}
    >
      <DatePicker
        label="From Date"
        value={fromDate}
        onChange={onFromDateChange}
        maxDate={toDate ?? undefined}
        slotProps={{
          textField: {
            size: "small",
            sx: {
              width: { xs: "100%", sm: 160 },
            },
          },
        }}
      />

      <DatePicker
        label="To Date"
        value={toDate}
        onChange={onToDateChange}
        minDate={fromDate ?? undefined}
        slotProps={{
          textField: {
            size: "small",
            sx: {
              width: { xs: "100%", sm: 160 },
            },
          },
        }}
      />

      <Button
        variant="text"
        color="inherit"
        startIcon={<RestartAltRoundedIcon />}
        onClick={onReset}
        disabled={!fromDate && !toDate}
        sx={{
          color: "text.secondary",
        }}
      >
        Reset
      </Button>
    </Box>
  );
};

export default DateFilter;
import { Chip } from "@mui/material";
import type { OvertimeStatus } from "../../types/overtime";

interface StatusChipProps {
  status: OvertimeStatus;
}

const statusStyles = {
  Approved: {
    bgcolor: "#dff3df",
    color: "#397a42",
  },
  Pending: {
    bgcolor: "#fff4cf",
    color: "#c18b00",
  },
  Rejected: {
    bgcolor: "#ffe0e0",
    color: "#e32323",
  },
};

const StatusChip = ({ status }: StatusChipProps) => {
  return (
    <Chip
      label={status}
      size="small"
      sx={{
        height: 25,
        minWidth: 68,
        borderRadius: 1,
        fontSize: 10.5,
        fontWeight: 600,
        ...statusStyles[status],
      }}
    />
  );
};

export default StatusChip;
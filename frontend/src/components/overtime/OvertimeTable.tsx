import {
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";

import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import StatusChip from "./StatusChip";
import type { OvertimeRequest } from "../../types/overtime";

interface OvertimeTableProps {
  requests: OvertimeRequest[];
  onView: (request: OvertimeRequest) => void;
}

const OvertimeTable = ({
  requests,
  onView,
}: OvertimeTableProps) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 1.5,
        bgcolor: "#ffffff",
      }}
    >
      <TableContainer>
        <Table
          sx={{
            minWidth: 1000,
            border: "1px solid #dfe4ea",
          }}
        >
          <TableHead>
            <TableRow>
              {[
                "FROM DATE",
                "TO DATE",
                "REQUEST TYPE",
                "TOTAL REQUESTED OT HOURS",
                "TOTAL APPROVED OT HOURS",
                "SUBMITTED DATE",
                "STATUS",
                "ACTION",
              ].map((heading) => (
                <TableCell
                  key={heading}
                  sx={{
                    bgcolor: "#173f87",
                    color: "#ffffff",
                    fontSize: 11.5,
                    fontWeight: 700,
                    py: 1.4,
                    px: 1.2,
                    whiteSpace: "nowrap",
                    borderBottom: "none",
                  }}
                >
                  {heading}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {requests.map((request) => (
              <TableRow
                key={request.id}
                sx={{
                  "& td": {
                    borderBottom: "1px solid #e1e4e8",
                  },
                  "&:hover": {
                    bgcolor: "#fafbfc",
                  },
                }}
              >
                <TableCell sx={cellStyle}>
                  {request.fromDate}
                </TableCell>

                <TableCell sx={cellStyle}>
                  {request.toDate}
                </TableCell>

                <TableCell sx={cellStyle}>
                  {request.requestType}
                </TableCell>

                <TableCell sx={cellStyle}>
                  {request.totalRequestedHours}
                </TableCell>

                <TableCell sx={cellStyle}>
                  {request.totalApprovedHours}
                </TableCell>

                <TableCell sx={cellStyle}>
                  {request.submittedDate}
                </TableCell>

                <TableCell sx={cellStyle}>
                  <StatusChip status={request.status} />
                </TableCell>

                <TableCell sx={cellStyle}>
                  <Tooltip title="View">
                    <IconButton
                      size="small"
                      onClick={() => onView(request)}
                    >
                      <VisibilityOutlinedIcon
                        sx={{
                          color: "#16a6c8",
                          fontSize: 20,
                        }}
                      />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}

            {requests.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography
                    sx={{
                      py: 4,
                      color: "text.secondary",
                    }}
                  >
                    No overtime requests found.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

const cellStyle = {
  fontSize: 12.5,
  color: "#5b6068",
  py: 1.35,
  px: 1.2,
  whiteSpace: "nowrap",
};

export default OvertimeTable;
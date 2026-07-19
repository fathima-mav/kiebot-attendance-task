import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

import StatusChip from "../components/overtime/StatusChip";

import type {
  OvertimeEntry,
  OvertimeRequest,
} from "../types/overtime";

interface ViewRequestDialogProps {
  open: boolean;
  request: OvertimeRequest | null;
  onClose: () => void;
}

interface DetailItemProps {
  label: string;
  value: string;
}

const formatDate = (date: string) => {
  if (!date) {
    return "-";
  }

  const parts = date.split("-");

  if (parts.length !== 3) {
    return date;
  }

  return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

const formatTime = (time: string) => {
  if (!time) {
    return "-";
  }

  return time.slice(0, 5);
};

const DetailItem = ({
  label,
  value,
}: DetailItemProps) => {
  return (
    <Box>
      <Typography
        sx={{
          mb: 0.45,
          fontSize: 10.5,
          color: "#64748b",
        }}
      >
        {label}
      </Typography>

      <Box
        sx={{
          minHeight: 38,
          px: 1.4,
          py: 1,

          display: "flex",
          alignItems: "center",

          bgcolor: "#ffffff",
          border: "1px solid #d9e1ea",
          borderRadius: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 600,
            color: "#24324a",
          }}
        >
          {value || "-"}
        </Typography>
      </Box>
    </Box>
  );
};

const EntryRow = ({
  entry,
}: {
  entry: OvertimeEntry;
}) => {
  return (
    <TableRow
      sx={{
        "&:last-child td": {
          borderBottom: 0,
        },
      }}
    >
      <TableCell sx={bodyCellStyle}>
        {formatDate(entry.date)}
      </TableCell>

      <TableCell sx={bodyCellStyle}>
        {entry.shift}
      </TableCell>

      <TableCell sx={bodyCellStyle}>
        {formatTime(entry.punchIn)}
      </TableCell>

      <TableCell sx={bodyCellStyle}>
        {formatTime(entry.punchOut)}
      </TableCell>

      <TableCell sx={bodyCellStyle}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.7,
          }}
        >
          {formatTime(entry.otHours)}

          <AccessTimeRoundedIcon
            sx={{
              fontSize: 15,
              color: "#7890a8",
            }}
          />
        </Box>
      </TableCell>
    </TableRow>
  );
};

const ViewRequestDialog = ({
  open,
  request,
  onClose,
}: ViewRequestDialogProps) => {
  if (!request) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 1.5,
            maxHeight: "88vh",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          minHeight: 58,
          px: 2.5,
          py: 1.5,

          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography
          sx={{
            fontSize: 15,
            fontWeight: 700,
            color: "#182033",
          }}
        >
          Overtime Request Details
        </Typography>

        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Close details"
          sx={{
            color: "#687386",
          }}
        >
          <CloseRoundedIcon
            sx={{
              fontSize: 20,
            }}
          />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent
        sx={{
          px: 2.5,
          py: 2,
          bgcolor: "#f8fafc",
        }}
      >
        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },

            gap: 1.5,
          }}
        >
          <DetailItem
            label="From Date"
            value={formatDate(request.fromDate)}
          />

          <DetailItem
            label="To Date"
            value={formatDate(request.toDate)}
          />

          <DetailItem
            label="Request Type"
            value={request.requestType}
          />

          <DetailItem
            label="Submitted Date"
            value={formatDate(
              request.submittedDate,
            )}
          />

          <DetailItem
            label="Requested OT Hours"
            value={formatTime(
              request.totalRequestedHours,
            )}
          />

          <DetailItem
            label="Approved OT Hours"
            value={formatTime(
              request.totalApprovedHours,
            )}
          />

          <Box>
            <Typography
              sx={{
                mb: 0.45,
                fontSize: 10.5,
                color: "#64748b",
              }}
            >
              Status
            </Typography>

            <Box
              sx={{
                minHeight: 38,
                px: 1.4,
                py: 0.7,

                display: "flex",
                alignItems: "center",

                bgcolor: "#ffffff",
                border:
                  "1px solid #d9e1ea",
                borderRadius: 1,
              }}
            >
              <StatusChip
                status={request.status}
              />
            </Box>
          </Box>

          <Box
            sx={{
              gridColumn: {
                xs: "auto",
                sm: "span 2",
                md: "span 1",
              },
            }}
          >
            <DetailItem
              label="Remarks"
              value={request.remarks || "-"}
            />
          </Box>
        </Box>

        <Box
          sx={{
            mt: 2,
          }}
        >
          <Typography
            sx={{
              mb: 1,
              fontSize: 13,
              fontWeight: 700,
              color: "#202b42",
            }}
          >
            Overtime Entries
          </Typography>

          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              border:
                "1px solid #dce4ed",
              borderRadius: 1,
              overflowX: "auto",
            }}
          >
            <Table
              size="small"
              sx={{
                minWidth: 650,
              }}
            >
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#173f87",
                  }}
                >
                  <TableCell
                    sx={headerCellStyle}
                  >
                    Date
                  </TableCell>

                  <TableCell
                    sx={headerCellStyle}
                  >
                    Shift
                  </TableCell>

                  <TableCell
                    sx={headerCellStyle}
                  >
                    Punch In
                  </TableCell>

                  <TableCell
                    sx={headerCellStyle}
                  >
                    Punch Out
                  </TableCell>

                  <TableCell
                    sx={headerCellStyle}
                  >
                    OT Hours
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {request.entries?.length ? (
                  request.entries.map(
                    (entry) => (
                      <EntryRow
                        key={entry.id}
                        entry={entry}
                      />
                    ),
                  )
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      align="center"
                      sx={{
                        py: 4,
                        fontSize: 12,
                        color:
                          "text.secondary",
                      }}
                    >
                      No overtime entries
                      available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </DialogContent>

      <Divider />

      <DialogActions
        sx={{
          px: 2.5,
          py: 1.5,
        }}
      >
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            minWidth: 120,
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
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const headerCellStyle = {
  py: 1.2,
  px: 1.5,

  color: "#ffffff",
  fontSize: 10.5,
  fontWeight: 700,
  textTransform: "uppercase",
  whiteSpace: "nowrap",
};

const bodyCellStyle = {
  py: 1.4,
  px: 1.5,

  fontSize: 11.5,
  color: "#344054",
  whiteSpace: "nowrap",
};

export default ViewRequestDialog;
import {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Snackbar,
  Typography,
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import type { Dayjs } from "dayjs";

import Navbar from "../components/layout/Navbar";
import OvertimeTable from "../components/overtime/OvertimeTable";

import SubmitRequestDialog from "../dialogs/SubmitRequestDialog";
import ViewRequestDialog from "../dialogs/ViewRequestDialog";
import BulkRequestDialog from "../dialogs/BulkRequestDialog";

import {
  apiRequestToFrontend,
  createOvertimeRequest,
  getOvertimeRequests,
  type CreateOvertimePayload,
} from "../services/overtimeService";

import type {
  OvertimeRequest,
  OvertimeType,
} from "../types/overtime";

const ROWS_PER_PAGE = 7;

const OvertimePage = () => {
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] =
    useState<Dayjs | null>(null);

  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] =
    useState(1);

  const [requests, setRequests] =
    useState<OvertimeRequest[]>([]);

  const [selectedRequest, setSelectedRequest] =
    useState<OvertimeRequest | null>(null);

  const [viewDialogOpen, setViewDialogOpen] =
    useState(false);

  const [submitDialogOpen, setSubmitDialogOpen] =
    useState(false);

  const [
    selectedOvertimeType,
    setSelectedOvertimeType,
  ] = useState<OvertimeType>(
    "Compensatory Off",
  );

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const fetchRequests = async (
    requestedPage: number,
    date: Dayjs | null,
  ) => {
    try {
      setLoading(true);
      setError("");

      const formattedDate = date
        ? date.format("YYYY-MM-DD")
        : undefined;

      const response =
        await getOvertimeRequests(
          requestedPage,
          formattedDate,
        );

      const convertedRequests =
        response.results.map(
          apiRequestToFrontend,
        );

      const calculatedTotalPages =
        Math.max(
          1,
          Math.ceil(
            response.count /
              ROWS_PER_PAGE,
          ),
        );

      setRequests(convertedRequests);
      setTotalPages(
        calculatedTotalPages,
      );

      if (
        requestedPage >
        calculatedTotalPages
      ) {
        setPage(calculatedTotalPages);
      }
    } catch (fetchError) {
      console.error(
        "Failed to load overtime requests:",
        fetchError,
      );

      setError(
        "Backend-ൽ നിന്ന് overtime requests load ചെയ്യാൻ കഴിഞ്ഞില്ല. Backend server run ചെയ്യുന്നുണ്ടോ എന്ന് check ചെയ്യുക.",
      );

      setRequests([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRequests(
      page,
      selectedDate,
    );
  }, [page, selectedDate]);

  const handleView = (
    request: OvertimeRequest,
  ) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const handleSubmitRequest = async (
    payload: CreateOvertimePayload,
  ) => {
    try {
      setSaving(true);
      setError("");

      await createOvertimeRequest(
        payload,
      );

      setSubmitDialogOpen(false);
      setSelectedDate(null);
      setPage(1);

      await fetchRequests(
        1,
        null,
      );

      setSuccessMessage(
        "Overtime request successfully submitted.",
      );
    } catch (submitError) {
      console.error(
        "Failed to submit overtime request:",
        submitError,
      );

      setError(
        "Request backend-ലേക്ക് save ചെയ്യാൻ കഴിഞ്ഞില്ല. Backend server, API, CORS settings എന്നിവ check ചെയ്യുക.",
      );

      throw submitError;
    } finally {
      setSaving(false);
    }
  };

  
const [bulkDialogOpen, setBulkDialogOpen] =
  useState(false);

  const handleDateChange = (
    value: Dayjs | null,
  ) => {
    setSelectedDate(value);
    setPage(1);
  };

  const handlePreviousPage = () => {
    setPage((previousPage) =>
      Math.max(
        1,
        previousPage - 1,
      ),
    );
  };

  const handleNextPage = () => {
    setPage((previousPage) =>
      Math.min(
        totalPages,
        previousPage + 1,
      ),
    );
  };

  const getVisiblePageNumbers =
    () => {
      if (totalPages <= 3) {
        return Array.from(
          {
            length: totalPages,
          },
          (_, index) =>
            index + 1,
        );
      }

      if (page <= 2) {
        return [1, 2, 3];
      }

      if (
        page >=
        totalPages - 1
      ) {
        return [
          totalPages - 2,
          totalPages - 1,
          totalPages,
        ];
      }

      return [
        page - 1,
        page,
        page + 1,
      ];
    };

  const visiblePageNumbers =
    getVisiblePageNumbers();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#424242",
        p: {
          xs: 1,
          md: 2,
        },
      }}
    >
      {/* Top breadcrumb/path */}
      <Typography
        sx={{
          color: "#d5d5d5",
          fontSize: 15,
          mb: 1,
        }}
      >
        Overtime Requests

        {submitDialogOpen && (
          <>
            {" / New Request / "}
            {selectedOvertimeType}
          </>
        )}
      </Typography>

      {/* Main application page */}
      <Box
        sx={{
          bgcolor: "#f3f4f6",
          minHeight:
            "calc(100vh - 55px)",

          p: {
            xs: 1.5,
            md: 2.5,
          },

          position: "relative",
          overflow: "hidden",
        }}
      >
        <Navbar />

        {/* Header and filter card */}
        <Box
          sx={{
            mt: 1.2,
            bgcolor: "#ffffff",
            borderRadius: 1.5,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: {
                xs: 2,
                md: 3,
              },

              py: 1.8,

              borderBottom:
                "1px solid #eceff3",

              display: "flex",

              alignItems: {
                xs: "flex-start",
                sm: "center",
              },

              justifyContent:
                "space-between",

              flexDirection: {
                xs: "column",
                sm: "row",
              },

              gap: 1.5,
            }}
          >
            <Typography
              sx={{
                fontWeight: 700,
                color: "#202b42",
                fontSize: 16,
              }}
            >
              Overtime Requests
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Button
  variant="outlined"
  sx={outlineButtonStyle}
  onClick={() => setBulkDialogOpen(true)}
>
  Bulk Request
</Button>

              <Button
                variant="outlined"
                sx={
                  outlineButtonStyle
                }
                onClick={() =>
                  navigate(
                    "/my-approvals",
                  )
                }
              >
                My Approvals
              </Button>

              <Button
                variant="contained"
                disabled={saving}
                onClick={() =>
                  setSubmitDialogOpen(
                    true,
                  )
                }
                sx={{
                  ...filledButtonStyle,
                  boxShadow: "none",
                }}
              >
                {saving
                  ? "Saving..."
                  : "Submit Request"}
              </Button>
            </Box>
          </Box>

          {/* Date filter and pagination */}
          <Box
            sx={{
              minHeight: 64,

              px: {
                xs: 2,
                md: 3,
              },

              py: 1.5,

              display: "flex",

              justifyContent:
                "space-between",

              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <DatePicker
              label="Date"
              value={selectedDate}
              onChange={
                handleDateChange
              }
              format="DD-MM-YYYY"
              slotProps={{
                field: {
                  clearable: true,
                },

                textField: {
                  size: "small",

                  sx: {
                    width: 170,

                    "& .MuiInputBase-root":
                      {
                        fontSize: 12,
                        height: 38,
                      },
                  },
                },
              }}
            />

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: {
                  xs: 0.3,
                  sm: 1.2,
                },

                flexWrap: "wrap",
              }}
            >
              <Button
                size="small"
                onClick={
                  handlePreviousPage
                }
                disabled={
                  page === 1 ||
                  loading
                }
                sx={{
                  fontSize: 12,
                  textTransform:
                    "none",
                }}
              >
                ← Previous
              </Button>

              {totalPages > 3 &&
                page > 2 && (
                  <>
                    <IconButton
                      size="small"
                      onClick={() =>
                        setPage(1)
                      }
                      sx={{
                        width: 29,
                        height: 29,
                        borderRadius: 1,
                        fontSize: 12,

                        bgcolor:
                          page === 1
                            ? "#153d86"
                            : "transparent",

                        color:
                          page === 1
                            ? "#ffffff"
                            : "#444444",

                        "&:hover": {
                          bgcolor:
                            page ===
                            1
                              ? "#153d86"
                              : "#f2f2f2",
                        },
                      }}
                    >
                      1
                    </IconButton>

                    {page > 3 && (
                      <Typography
                        sx={{
                          fontSize:
                            12,
                        }}
                      >
                        ...
                      </Typography>
                    )}
                  </>
                )}

              {visiblePageNumbers.map(
                (item) => {
                  const shouldHide =
                    totalPages > 3 &&
                    page > 2 &&
                    item === 1;

                  if (shouldHide) {
                    return null;
                  }

                  return (
                    <IconButton
                      key={item}
                      size="small"
                      disabled={
                        loading
                      }
                      onClick={() =>
                        setPage(item)
                      }
                      sx={{
                        width: 29,
                        height: 29,
                        borderRadius: 1,

                        bgcolor:
                          page ===
                          item
                            ? "#153d86"
                            : "transparent",

                        color:
                          page ===
                          item
                            ? "#ffffff"
                            : "#444444",

                        fontSize: 12,

                        "&:hover": {
                          bgcolor:
                            page ===
                            item
                              ? "#153d86"
                              : "#f2f2f2",
                        },

                        "&.Mui-disabled":
                          {
                            color:
                              page ===
                              item
                                ? "#ffffff"
                                : "#999999",

                            bgcolor:
                              page ===
                              item
                                ? "#153d86"
                                : "transparent",
                          },
                      }}
                    >
                      {item}
                    </IconButton>
                  );
                },
              )}

              {totalPages > 3 &&
                page <
                  totalPages -
                    1 && (
                  <>
                    {page <
                      totalPages -
                        2 && (
                      <Typography
                        sx={{
                          fontSize:
                            12,
                        }}
                      >
                        ...
                      </Typography>
                    )}

                    <IconButton
                      size="small"
                      disabled={loading}
                      onClick={() =>
                        setPage(
                          totalPages,
                        )
                      }
                      sx={{
                        width: 29,
                        height: 29,
                        borderRadius: 1,
                        fontSize: 12,

                        bgcolor:
                          page ===
                          totalPages
                            ? "#153d86"
                            : "transparent",

                        color:
                          page ===
                          totalPages
                            ? "#ffffff"
                            : "#444444",

                        "&:hover": {
                          bgcolor:
                            page ===
                            totalPages
                              ? "#153d86"
                              : "#f2f2f2",
                        },
                      }}
                    >
                      {totalPages}
                    </IconButton>
                  </>
                )}

              <Button
                size="small"
                onClick={
                  handleNextPage
                }
                disabled={
                  page ===
                    totalPages ||
                  loading
                }
                sx={{
                  fontSize: 12,
                  textTransform:
                    "none",
                }}
              >
                Next →
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Error message */}
        {error && (
          <Alert
            severity="error"
            onClose={() =>
              setError("")
            }
            sx={{
              mt: 1.5,
            }}
          >
            {error}
          </Alert>
        )}

        {/* Table card */}
        <Box
          sx={{
            mt: 1.2,
            bgcolor: "#ffffff",
            borderRadius: 1.5,
            p: 2,
          }}
        >
          {loading ? (
            <Box
              sx={{
                minHeight: 250,
                display: "grid",
                placeItems:
                  "center",
              }}
            >
              <Box
                sx={{
                  textAlign:
                    "center",
                }}
              >
                <CircularProgress
                  size={32}
                />

                <Typography
                  sx={{
                    mt: 1,
                    fontSize: 13,
                    color:
                      "text.secondary",
                  }}
                >
                  Loading overtime
                  requests...
                </Typography>
              </Box>
            </Box>
          ) : (
            <OvertimeTable
              requests={requests}
              onView={handleView}
            />
          )}
        </Box>

        {/* Submit request offcanvas */}
        <SubmitRequestDialog
          open={submitDialogOpen}
          onClose={() =>
            setSubmitDialogOpen(
              false,
            )
          }
          onSubmit={
            handleSubmitRequest
          }
          onRequestTypeChange={
            setSelectedOvertimeType
          }
        />
        <BulkRequestDialog
  open={bulkDialogOpen}
  onClose={() => setBulkDialogOpen(false)}
/>

        
      </Box>

      {/* View details dialog */}
      <ViewRequestDialog
        open={viewDialogOpen}
        request={selectedRequest}
        onClose={() => {
          setViewDialogOpen(false);
          setSelectedRequest(null);
        }}
      />

      {/* Success message */}
      <Snackbar
        open={Boolean(
          successMessage,
        )}
        autoHideDuration={3000}
        onClose={() =>
          setSuccessMessage("")
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() =>
            setSuccessMessage("")
          }
          sx={{
            width: "100%",
          }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

const outlineButtonStyle = {
  minWidth: 105,
  height: 36,
  fontSize: 12,
  borderRadius: 1,
  borderColor: "#234b92",
  color: "#234b92",
  textTransform: "none",
  fontWeight: 600,

  "&:hover": {
    borderColor: "#173f87",
    bgcolor: "#f4f7fc",
  },
};

const filledButtonStyle = {
  minWidth: 105,
  height: 36,
  fontSize: 12,
  borderRadius: 1,
  bgcolor: "#173f87",
  textTransform: "none",
  fontWeight: 600,

  "&:hover": {
    bgcolor: "#123571",
  },

  "&.Mui-disabled": {
    bgcolor: "#94a3b8",
    color: "#ffffff",
  },
};

export default OvertimePage;
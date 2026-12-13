
import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  Ticket,
  Clock,
  XCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  History,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";

// ---------- Helper functions ----------

const getEvent = (booking) =>
  booking?.event ??
  booking?.eventDetails ??
  booking?.eventResponse ??
  {};

const getBookingId = (booking) =>
  booking?.id ??
  booking?.bookingId ??
  booking?.booking_id;

const getEventId = (booking) => {
  const event = getEvent(booking);

  return (
    booking?.eventId ??
    booking?.eventID ??
    event?.id ??
    event?.eventId
  );
};

const getEventName = (booking) => {
  const event = getEvent(booking);

  return (
    booking?.eventName ??
    booking?.name ??
    event?.name ??
    event?.eventName ??
    "Event"
  );
};

const getBookingDate = (booking, events = []) => {
  const event = getEvent(booking);

  const directDate =
    booking?.eventDateTime ??
    booking?.eventDate ??
    booking?.dateTime ??
    booking?.eventStartDateTime ??
    booking?.startDateTime ??
    event?.eventDateTime ??
    event?.eventDate ??
    event?.dateTime ??
    event?.startDateTime ??
    event?.date;

  if (directDate) return directDate;

  // If booking response only contains eventId, find the event.
  const eventId = getEventId(booking);

  const matchingEvent = events.find(
    (item) => String(item.id ?? item.eventId) === String(eventId)
  );

  return (
    matchingEvent?.eventDateTime ??
    matchingEvent?.eventDate ??
    matchingEvent?.dateTime ??
    matchingEvent?.startDateTime ??
    matchingEvent?.date ??
    null
  );
};

const getVenue = (booking, events = []) => {
  const event = getEvent(booking);
  const eventId = getEventId(booking);

  const matchingEvent = events.find(
    (item) => String(item.id ?? item.eventId) === String(eventId)
  );

  return (
    booking?.venue ??
    event?.venue ??
    matchingEvent?.venue ??
    "Venue unavailable"
  );
};

const getStatus = (booking) =>
  String(
    booking?.status ??
    booking?.bookingStatus ??
    "UNKNOWN"
  ).toUpperCase();

const getTickets = (booking) =>
  booking?.tickets ??
  booking?.quantity ??
  booking?.ticketCount ??
  booking?.numberOfTickets ??
  0;

const getTotal = (booking) =>
  booking?.totalPrice ??
  booking?.totalAmount ??
  booking?.amount ??
  0;

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

export default function MyBookings() {
  const queryClient = useQueryClient();

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // ---------- Load bookings ----------

  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: async () => {
      const response = await api.get("/bookings/me");
      const result = response.data;

      if (Array.isArray(result)) return result;
      if (Array.isArray(result?.content)) return result.content;
      if (Array.isArray(result?.data)) return result.data;
      if (Array.isArray(result?.bookings)) return result.bookings;

      return [];
    },
  });

  // ---------- Load events to fill missing event dates ----------

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const response = await api.get("/events");
      const result = response.data;

      if (Array.isArray(result)) return result;
      if (Array.isArray(result?.content)) return result.content;
      if (Array.isArray(result?.data)) return result.data;

      return [];
    },
    enabled: bookings.length > 0,
    retry: 1,
  });

  // ---------- Cancel booking ----------

  const cancelMutation = useMutation({
    mutationFn: async (bookingId) => {
      if (!bookingId) {
        throw new Error("Booking ID is missing.");
      }

      const response = await api.post(
        `/bookings/${bookingId}/cancel`
      );

      return response.data;
    },

    onSuccess: () => {
      setSelectedBooking(null);
      setErrorMessage("");
      setSuccessMessage("Booking cancelled successfully!");

      queryClient.invalidateQueries({
        queryKey: ["my-bookings"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events"],
      });
    },

    onError: (error) => {
      setErrorMessage(getErrorMessage(error));
    },
  });

  const handleCancel = () => {
    if (!selectedBooking) return;

    const bookingId = getBookingId(selectedBooking);

    if (!bookingId) {
      setErrorMessage("Booking ID not found. Please contact support.");
      return;
    }

    cancelMutation.mutate(bookingId);
  };

  // Show cancellation only for active bookings whose event has not started.
  // The backend must still enforce ownership, event time, duplicate cancellation,
  // and seat restoration.
  const canCancel = (booking) => {
    const status = getStatus(booking);
    if (status !== "CONFIRMED" && status !== "BOOKED") return false;

    const eventDate = getBookingDate(booking, events);
    if (!eventDate) return false;

    const parsedEventDate = new Date(eventDate);
    return (
      !Number.isNaN(parsedEventDate.getTime()) &&
      parsedEventDate.getTime() > Date.now()
    );
  };

  const confirmedCount = bookings.filter((booking) => {
    const status = getStatus(booking);
    return status === "CONFIRMED" || status === "BOOKED";
  }).length;

  const cancelledCount = bookings.filter(
    (booking) => getStatus(booking) === "CANCELLED"
  ).length;

  // ---------- Loading ----------

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080b18] flex items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="w-10 h-10 text-violet-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">
            Loading your bookings...
          </p>
        </div>
      </div>
    );
  }

  // ---------- Error ----------

  if (isError) {
    return (
      <div className="min-h-screen bg-[#080b18] flex items-center justify-center px-5">
        <div className="max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />

          <h2 className="text-xl font-bold text-white mb-2">
            Unable to load bookings
          </h2>

          <p className="text-slate-400 mb-5">
            {getErrorMessage(error)}
          </p>

          <button
            onClick={() => refetch()}
            className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ---------- Main page ----------

  return (
    <div className="min-h-screen bg-[#080b18] text-white px-4 sm:px-6 lg:px-10 py-10">
      <div className="max-w-7xl mx-auto">

        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-9"
        >
          <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold mb-3">
            <History size={17} />
            YOUR ACTIVITY
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
            My <span className="text-violet-400">Bookings</span>
          </h1>

          <p className="text-slate-400 mt-3">
            Manage your tickets and upcoming experiences.
          </p>
        </motion.div>

        {/* Summary */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-9">
          {[
            {
              label: "Total Bookings",
              value: bookings.length,
              icon: Ticket,
              color: "text-violet-400",
            },
            {
              label: "Active Bookings",
              value: confirmedCount,
              icon: CheckCircle2,
              color: "text-emerald-400",
            },
            {
              label: "Cancelled",
              value: cancelledCount,
              icon: XCircle,
              color: "text-red-400",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">
                      {item.label}
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {item.value}
                    </p>
                  </div>

                  <Icon className={`${item.color} w-8 h-8`} />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Success message */}

        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 flex items-center gap-2"
            >
              <CheckCircle2 size={19} />
              {successMessage}

              <button
                onClick={() => setSuccessMessage("")}
                className="ml-auto"
              >
                ×
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error message */}

        {errorMessage && (
          <div className="mb-5 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 flex items-center gap-2">
            <AlertCircle size={19} />
            <span>{errorMessage}</span>

            <button
              onClick={() => setErrorMessage("")}
              className="ml-auto"
            >
              ×
            </button>
          </div>
        )}

        {/* Booking heading */}

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold">
            Your Tickets
          </h2>

          <button
            onClick={() => {
              refetch();
              queryClient.invalidateQueries({
                queryKey: ["events"],
              });
            }}
            className="flex items-center gap-2 text-sm text-violet-300 hover:text-white"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* Empty state */}

        {bookings.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] py-16 px-6 text-center">
            <Ticket className="w-12 h-12 text-violet-400 mx-auto mb-5" />

            <h3 className="text-2xl font-bold mb-3">
              No bookings yet
            </h3>

            <p className="text-slate-400 mb-7">
              Explore events and book your first ticket!
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold"
            >
              Explore Events
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking, index) => {
              const status = getStatus(booking);
              const bookingId = getBookingId(booking);
              const eventDate = getBookingDate(booking, events);
              const cancellable = canCancel(booking);

              return (
                <motion.div
                  key={bookingId ?? index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] overflow-hidden hover:border-violet-400/30 transition"
                >
                  <div className="p-5 sm:p-6">

                    {/* Top section */}

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="text-xs text-violet-300 bg-violet-500/10 border border-violet-400/20 rounded-full px-3 py-1">
                            BOOKING #{bookingId ?? "—"}
                          </span>

                          <span
                            className={`text-xs rounded-full px-3 py-1 border ${
                              status === "CANCELLED"
                                ? "text-red-300 bg-red-500/10 border-red-400/20"
                                : cancellable
                                ? "text-emerald-300 bg-emerald-500/10 border-emerald-400/20"
                                : "text-slate-300 bg-slate-500/10 border-slate-400/20"
                            }`}
                          >
                            {status}
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-bold">
                          {getEventName(booking)}
                        </h3>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs text-slate-400">
                          TOTAL AMOUNT
                        </p>

                        <p className="text-2xl font-extrabold text-violet-300 mt-1">
                          ₹{Number(getTotal(booking)).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Booking details */}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-6">

                      <div className="flex items-center gap-3">
                        <CalendarDays className="text-violet-400 shrink-0" size={20} />

                        <div>
                          <p className="text-xs text-slate-500">
                            Event date
                          </p>

                          <p className="text-sm text-slate-200 mt-1">
                            {formatDate(eventDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <MapPin className="text-violet-400 shrink-0" size={20} />

                        <div>
                          <p className="text-xs text-slate-500">
                            Venue
                          </p>

                          <p className="text-sm text-slate-200 mt-1">
                            {getVenue(booking, events)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Ticket className="text-violet-400 shrink-0" size={20} />

                        <div>
                          <p className="text-xs text-slate-500">
                            Tickets
                          </p>

                          <p className="text-sm text-slate-200 mt-1">
                            {getTickets(booking)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom section */}

                    <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={15} />

                        Booking time:{" "}
                        {formatDate(
                          booking.bookedAt ??
                          booking.bookingDateTime ??
                          booking.bookingTime ??
                          booking.createdAt
                        )}
                      </div>

                      {cancellable && (
                        <button
                          disabled={!bookingId || cancelMutation.isPending}
                          onClick={() => {
                            setSelectedBooking(booking);
                            setErrorMessage("");
                          }}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-red-400/30 text-red-300 hover:bg-red-500/10 transition text-sm font-semibold disabled:opacity-40"
                        >
                          <XCircle size={17} />
                          Cancel Booking
                        </button>
                      )}

                      {status === "CANCELLED" && (
                        <span className="text-sm text-red-300">
                          This booking has been cancelled.
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancellation confirmation */}

      <AnimatePresence>
        {selectedBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => {
              if (!cancelMutation.isPending) {
                setSelectedBooking(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121629] p-7 shadow-2xl"
            >
              <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mb-5">
                <AlertCircle className="text-red-400 w-7 h-7" />
              </div>

              <h3 className="text-2xl font-bold mb-2">
                Cancel this booking?
              </h3>

              <p className="text-slate-400 text-sm leading-6 mb-6">
                Are you sure you want to cancel your tickets for{" "}
                <span className="text-white font-semibold">
                  {getEventName(selectedBooking)}
                </span>
                ?
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  disabled={cancelMutation.isPending}
                  onClick={() => setSelectedBooking(null)}
                  className="flex-1 rounded-xl border border-white/10 py-3 text-slate-300 hover:bg-white/5 transition disabled:opacity-50"
                >
                  Keep Booking
                </button>

                <button
                  disabled={cancelMutation.isPending}
                  onClick={handleCancel}
                  className="flex-1 rounded-xl bg-red-600 hover:bg-red-500 py-3 text-white font-semibold transition disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {cancelMutation.isPending ? (
                    <>
                      <LoaderCircle className="animate-spin" size={17} />
                      Cancelling...
                    </>
                  ) : (
                    "Yes, Cancel"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

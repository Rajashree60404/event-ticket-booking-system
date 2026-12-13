
import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  Users,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [tickets, setTickets] = useState(1);
  const [successMessage, setSuccessMessage] = useState("");

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["event-details", id],
    queryFn: async () => {
      const response = await api.get("/events");
      const events = Array.isArray(response.data) ? response.data : [];

      const selectedEvent = events.find(
        (item) => String(item.id) === String(id)
      );

      if (!selectedEvent) {
        throw new Error("Event not found");
      }

      return selectedEvent;
    },
    enabled: Boolean(id),
    staleTime: 15000,
    retry: 1,
  });

  const bookingMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(`/events/${id}/book`, {
        tickets: Number(tickets),
      });

      return response.data;
    },

    onSuccess: async () => {
      setSuccessMessage("Your tickets have been booked successfully!");

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["events"] }),
        queryClient.invalidateQueries({ queryKey: ["event-details", id] }),
        queryClient.invalidateQueries({ queryKey: ["my-bookings"] }),
      ]);

      setTimeout(() => {
        navigate("/my-bookings");
      }, 1200);
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080b14] p-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-6">
          <div className="h-80 rounded-3xl bg-white/5" />
          <div className="h-8 w-1/2 rounded bg-white/5" />
          <div className="h-5 w-1/3 rounded bg-white/5" />
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="min-h-screen bg-[#080b14] text-white flex items-center justify-center px-5">
        <div className="max-w-md text-center">
          <AlertCircle size={48} className="mx-auto text-red-400" />
          <h2 className="mt-5 text-2xl font-bold">Event unavailable</h2>
          <p className="mt-3 text-gray-400">
            {error?.message || "Unable to load this event."}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl bg-violet-600 px-6 py-3 font-semibold"
          >
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  const availableSeats = Number(event.availableSeats || 0);
  const price = Number(event.ticketPrice || 0);
  const eventTime = new Date(event.eventDateTime).getTime();

  const isPast =
    !Number.isFinite(eventTime) || eventTime <= Date.now();

  const isBookable = availableSeats > 0 && !isPast;
  const total = price * tickets;

  const handleBooking = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login", {
        state: { from: { pathname: `/events/${id}` } },
      });
      return;
    }

    bookingMutation.mutate();
  };

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-violet-300"
        >
          <ArrowLeft size={17} />
          Back to events
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mt-7 grid gap-8 lg:grid-cols-[1.5fr_0.85fr]"
        >

          {/* Event information */}
          <section>
            <div className="relative h-72 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950 via-indigo-950 to-slate-900 sm:h-[430px]">
              {event.imageUrl ? (
                <img
                  src={event.imageUrl}
                  alt={event.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Ticket size={90} className="text-violet-300/30" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />

              <span className="absolute left-6 top-6 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                {String(event.category || "EVENT").replaceAll("_", " ")}
              </span>

              <div className="absolute bottom-7 left-6 right-6">
                <p className="text-sm font-semibold text-violet-300">
                  EVENT EXPERIENCE
                </p>
                <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">
                  {event.name}
                </h1>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-2xl font-bold">About this event</h2>
              <p className="mt-3 leading-7 text-gray-400">
                Join us at {event.name} and experience something memorable.
                Reserve your tickets before availability runs out.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">

              <div className="rounded-2xl border border-white/10 bg-[#111522] p-5">
                <CalendarDays className="text-violet-400" size={23} />
                <p className="mt-4 text-xs text-gray-500">EVENT DATE</p>
                <p className="mt-1 font-semibold">
                  {formatDate(event.eventDateTime)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111522] p-5">
                <Clock className="text-violet-400" size={23} />
                <p className="mt-4 text-xs text-gray-500">STARTING TIME</p>
                <p className="mt-1 font-semibold">
                  {formatTime(event.eventDateTime)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111522] p-5">
                <MapPin className="text-violet-400" size={23} />
                <p className="mt-4 text-xs text-gray-500">VENUE</p>
                <p className="mt-1 font-semibold">{event.venue}</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111522] p-5">
                <Users className="text-violet-400" size={23} />
                <p className="mt-4 text-xs text-gray-500">AVAILABLE SEATS</p>
                <p className="mt-1 font-semibold">
                  {availableSeats} seats
                </p>
              </div>
            </div>
          </section>

          {/* Booking panel */}
          <aside>
            <div className="sticky top-8 rounded-3xl border border-white/10 bg-[#111522] p-6 shadow-2xl shadow-black/20 sm:p-8">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-widest text-violet-400">
                    TICKET PRICE
                  </p>
                  <h2 className="mt-2 text-3xl font-extrabold">
                    {currency(price)}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Per ticket
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10">
                  <Ticket size={28} className="text-violet-400" />
                </div>
              </div>

              <div className="my-7 border-t border-white/10" />

              <p className="font-semibold">Select number of tickets</p>
              <p className="mt-1 text-sm text-gray-500">
                Choose how many tickets you need.
              </p>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0f1b] p-3">
                <button
                  type="button"
                  disabled={tickets <= 1}
                  onClick={() => setTickets((value) => Math.max(1, value - 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 transition hover:bg-violet-600 disabled:opacity-30"
                >
                  <Minus size={18} />
                </button>

                <motion.span
                  key={tickets}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-2xl font-bold"
                >
                  {tickets}
                </motion.span>

                <button
                  type="button"
                  disabled={tickets >= Math.min(availableSeats, 10)}
                  onClick={() =>
                    setTickets((value) =>
                      Math.min(value + 1, availableSeats, 10)
                    )
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 transition hover:bg-violet-500 disabled:opacity-30"
                >
                  <Plus size={18} />
                </button>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Maximum 10 tickets per booking, subject to availability.
              </p>

              <div className="mt-7 space-y-3 rounded-2xl bg-white/[0.04] p-5">
                <div className="flex justify-between text-sm text-gray-400">
                  <span>{currency(price)} × {tickets} tickets</span>
                  <span>{currency(total)}</span>
                </div>

                <div className="border-t border-white/10 pt-4 flex justify-between">
                  <span className="font-semibold">Total amount</span>
                  <span className="text-xl font-extrabold text-violet-300">
                    {currency(total)}
                  </span>
                </div>
              </div>

              {successMessage && (
                <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                  <CheckCircle2 size={19} />
                  {successMessage}
                </div>
              )}

              {bookingMutation.isError && (
                <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                  {bookingMutation.error?.response?.data?.message ||
                    "Booking failed. Please check availability and try again."}
                </div>
              )}

              <button
                type="button"
                onClick={handleBooking}
                disabled={
                  !isBookable ||
                  bookingMutation.isPending ||
                  Boolean(successMessage) ||
                  tickets > availableSeats
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 font-bold shadow-lg shadow-violet-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {bookingMutation.isPending ? (
                  "Confirming booking..."
                ) : successMessage ? (
                  "Booking confirmed"
                ) : !isBookable ? (
                  isPast ? "Event has started" : "Sold out"
                ) : (
                  <>
                    Confirm Booking <Sparkles size={18} />
                  </>
                )}
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={16} className="text-emerald-400" />
                Secure booking with your Eventra account
              </div>
            </div>
          </aside>

        </motion.div>
      </div>
    </main>
  );
}


import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  CalendarDays,
  Ticket,
  Users,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  TrendingUp,
  RefreshCw,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import adminService from "../services/adminService";
import StatCard from "../admin/StatCard";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    data: events = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin-events"],
    queryFn: adminService.getEvents,
    staleTime: 30000,
  });

  const eventList = Array.isArray(events) ? events : [];

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteEvent(id),

    onSuccess: () => {
      toast.success("Event deleted successfully!");
      setDeleteTarget(null);

      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },

    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Unable to delete event."
      );
    },
  });

  const totalEvents = eventList.length;

  const upcomingEvents = eventList.filter(
    (event) => new Date(event.eventDateTime).getTime() > Date.now()
  ).length;

  const totalSeats = eventList.reduce(
    (sum, event) =>
      sum + Number(event.totalSeats || event.availableSeats || 0),
    0
  );

  const availableSeats = eventList.reduce(
    (sum, event) => sum + Number(event.availableSeats || 0),
    0
  );

  const soldSeats = Math.max(0, totalSeats - availableSeats);

  const recentEvents = [...eventList]
    .sort(
      (a, b) =>
        new Date(b.eventDateTime) - new Date(a.eventDateTime)
    )
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-2xl bg-white/5"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center">
        <h2 className="text-xl font-bold">Unable to load dashboard</h2>
        <p className="mt-2 text-sm text-gray-400">
          Please check your backend connection and admin authorization.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-5 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-r from-[#29174d] via-[#201b48] to-[#111d3d] p-7 md:p-9"
      >
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-purple-500/20 blur-[80px]" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-bold tracking-widest text-purple-300">
              EVENTRA ADMIN CONSOLE
            </span>

            <h2 className="mt-3 font-['Outfit'] text-2xl font-bold md:text-3xl">
              Welcome back, Administrator!
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-gray-300">
              Manage your events, monitor ticket availability and create
              experiences your audience will love.
            </p>
          </div>

          <Link
            to="/admin/events/create"
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-purple-950 transition hover:bg-purple-100"
          >
            <Plus size={18} />
            Create Event
          </Link>
        </div>
      </motion.section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Overview</h2>
            <p className="mt-1 text-sm text-gray-500">
              Your event performance at a glance
            </p>
          </div>

          <button
            onClick={() => refetch()}
            className="rounded-xl border border-white/10 p-3 text-gray-400 hover:bg-white/5"
            aria-label="Refresh dashboard"
          >
            <RefreshCw
              size={17}
              className={isFetching ? "animate-spin" : ""}
            />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Events"
            value={totalEvents}
            icon={CalendarDays}
            color="bg-purple-500/10 text-purple-400"
            description="All events in the system"
          />

          <StatCard
            title="Upcoming Events"
            value={upcomingEvents}
            icon={TrendingUp}
            color="bg-blue-500/10 text-blue-400"
            description="Events scheduled in the future"
          />

          <StatCard
            title="Total Capacity"
            value={totalSeats.toLocaleString("en-IN")}
            icon={Users}
            color="bg-emerald-500/10 text-emerald-400"
            description="Total event seats"
          />

          <StatCard
            title="Tickets Sold"
            value={soldSeats.toLocaleString("en-IN")}
            icon={Ticket}
            color="bg-orange-500/10 text-orange-400"
            description="Calculated from seat availability"
          />
        </div>
      </section>

      {/* Seat availability */}
      <section className="rounded-2xl border border-white/10 bg-[#111522] p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold">Ticket Availability</h3>
            <p className="mt-1 text-xs text-gray-500">
              Overall seat utilization across all events
            </p>
          </div>

          <span className="text-sm font-semibold text-purple-300">
            {totalSeats > 0
              ? `${Math.round((soldSeats / totalSeats) * 100)}% sold`
              : "No seats yet"}
          </span>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-400 transition-all duration-700"
            style={{
              width: `${
                totalSeats > 0 ? (soldSeats / totalSeats) * 100 : 0
              }%`,
            }}
          />
        </div>

        <div className="mt-4 flex justify-between text-xs text-gray-400">
          <span>{soldSeats.toLocaleString("en-IN")} sold</span>
          <span>{availableSeats.toLocaleString("en-IN")} available</span>
        </div>
      </section>

      {/* Recent events */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111522]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-6">
          <div>
            <h3 className="font-bold">Recent Events</h3>
            <p className="mt-1 text-xs text-gray-500">
              Manage events on your platform
            </p>
          </div>

          <Link
            to="/admin/events"
            className="flex items-center gap-2 text-sm font-semibold text-purple-400 hover:text-purple-300"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {recentEvents.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays size={35} className="mx-auto text-gray-600" />
            <p className="mt-4 font-semibold">No events created yet</p>
            <p className="mt-2 text-sm text-gray-500">
              Start by creating your first event.
            </p>
            <Link
              to="/admin/events/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold"
            >
              <Plus size={17} /> Create Event
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-white/[0.02] text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4">Event</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Seats Left</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {recentEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="transition hover:bg-white/[0.025]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {event.imageUrl ? (
                          <img
                            src={event.imageUrl}
                            alt=""
                            className="h-11 w-11 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-500/10 text-purple-300">
                            <Ticket size={18} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-white">
                            {event.name}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={12} />
                            {event.venue}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-gray-400">
                      <span className="flex items-center gap-2">
                        <Clock size={14} />
                        {formatDate(event.eventDateTime)}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-300">
                      {formatPrice(event.ticketPrice)}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                        {event.availableSeats ?? 0}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/events/edit/${event.id}`)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-400 transition hover:bg-blue-500/20"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(event)}
                          disabled={deleteMutation.isPending}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151827] p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
                <Trash2 size={23} />
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <h3 className="text-xl font-bold text-white">
              Delete this event?
            </h3>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
              >
                <Trash2 size={16} />
                {deleteMutation.isPending ? "Deleting..." : "Delete Event"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

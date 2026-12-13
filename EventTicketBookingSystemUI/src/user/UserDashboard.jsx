
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Search,
  CalendarDays,
  MapPin,
  Ticket,
  ArrowRight,
  Sparkles,
  LoaderCircle,
  AlertCircle,
  Compass,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import api from "../services/api";

const formatDate = (value) => {
  if (!value) return "Date to be announced";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getEventsArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export default function UserDashboard() {
  const [search, setSearch] = useState("");
  const [venue, setVenue] = useState("");
  const [category, setCategory] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const filters = { search, venue, category, dateFrom, dateTo, minPrice, maxPrice };
  const hasFilters = Object.values(filters).some((value) => String(value).trim() !== "");

  const clearFilters = () => {
    setSearch("");
    setVenue("");
    setCategory("");
    setDateFrom("");
    setDateTo("");
    setMinPrice("");
    setMaxPrice("");
  };

  const userName = localStorage.getItem("name") || "Event Explorer";

  const {
    data: events = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["events", filters],
    queryFn: async () => {
      if (minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)) {
        throw new Error("Minimum price cannot be greater than maximum price.");
      }
      const params = {};
      if (search.trim()) params.name = search.trim();
      if (venue.trim()) params.venue = venue.trim();
      if (category) params.category = category;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      if (minPrice !== "") params.minPrice = minPrice;
      if (maxPrice !== "") params.maxPrice = maxPrice;

      const response = hasFilters
        ? await api.get("/events/search", { params })
        : await api.get("/events");

      return getEventsArray(response.data);
    },
  });

  // Show only upcoming events.
  const upcomingEvents = useMemo(() => {
    const now = new Date();

    return events
      .filter((event) => {
        const eventDate = new Date(event.eventDateTime);
        return (
          !Number.isNaN(eventDate.getTime()) &&
          eventDate >= now
        );
      })
      .sort(
        (a, b) =>
          new Date(a.eventDateTime) - new Date(b.eventDateTime)
      );
  }, [events]);

  // The backend applies the selected search and filter criteria.
  const filteredEvents = upcomingEvents;
  const featuredEvents = filteredEvents.slice(0, 6);
  const categories = [...new Set(events.map((event) => event.category).filter(Boolean))];

  return (
    <div className="min-h-screen bg-[#080b18] text-white">

      {/* Hero section */}
      <section className="relative overflow-hidden px-4 sm:px-8 lg:px-12 pt-12 pb-14">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-[120px]" />

        <div className="relative max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="grid lg:grid-cols-[1.4fr_0.6fr] gap-10 items-center"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300 mb-6">
                <Sparkles size={16} />
                YOUR EVENT SPACE
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                Welcome back,
                <br />
                <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
                  {userName}!
                </span>
              </h1>

              <p className="text-slate-400 mt-5 text-base sm:text-lg max-w-xl leading-relaxed">
                Discover exciting experiences, find your next favourite event,
                and make every moment memorable.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <a
                  href="#upcoming-events"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold transition-all hover:-translate-y-1 shadow-lg shadow-violet-600/20"
                >
                  Explore Events
                  <ArrowRight size={18} />
                </a>

                <Link
                  to="/my-bookings"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 font-semibold transition"
                >
                  <Ticket size={18} />
                  My Bookings
                </Link>
              </div>
            </div>

            {/* Dashboard highlight */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 via-indigo-600/10 to-transparent p-8 overflow-hidden">
                <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-violet-500/20 blur-3xl" />

                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-violet-500/20 flex items-center justify-center mb-7">
                    <Compass size={30} className="text-violet-300" />
                  </div>

                  <p className="text-sm text-violet-300 font-semibold mb-2">
                    YOUR NEXT EXPERIENCE
                  </p>

                  <h2 className="text-3xl font-bold leading-tight">
                    Find something
                    <br />
                    unforgettable.
                  </h2>

                  <p className="text-slate-400 mt-4 text-sm leading-6">
                    Music, technology, workshops and more.
                    Discover experiences added by our event organisers.
                  </p>

                  <div className="flex items-center gap-2 mt-7 text-violet-300 text-sm font-semibold">
                    Explore what's happening
                    <ArrowRight size={17} />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Quick information */}
      <section className="px-4 sm:px-8 lg:px-12 pb-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              title: "Upcoming Events",
              value: upcomingEvents.length,
              icon: CalendarDays,
              color: "text-violet-400",
            },
            {
              title: "Available Experiences",
              value: events.length,
              icon: Sparkles,
              color: "text-indigo-400",
            },
            {
              title: "Your Bookings",
              value: "View",
              icon: Ticket,
              color: "text-fuchsia-400",
              link: "/my-bookings",
            },
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 flex items-center justify-between hover:bg-white/[0.07] transition"
              >
                <div>
                  <p className="text-sm text-slate-400">{item.title}</p>
                  {item.link ? (
                    <Link
                      to={item.link}
                      className="text-2xl font-bold mt-2 inline-flex items-center gap-2 hover:text-violet-300"
                    >
                      {item.value}
                      <ArrowRight size={18} />
                    </Link>
                  ) : (
                    <p className="text-3xl font-bold mt-2">
                      {item.value}
                    </p>
                  )}
                </div>

                <div className="w-12 h-12 rounded-xl bg-white/[0.05] flex items-center justify-center">
                  <Icon className={item.color} size={25} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Events section */}
      <section
        id="upcoming-events"
        className="px-4 sm:px-8 lg:px-12 py-10"
      >
        <div className="max-w-7xl mx-auto">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <div>
              <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold mb-3">
                <Sparkles size={16} />
                HANDPICKED FOR YOU
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold">
                Upcoming <span className="text-violet-400">Events</span>
              </h2>

              <p className="text-slate-400 mt-2">
                Find your next great experience.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-violet-300">
              <SlidersHorizontal size={18} />
              Search and filter events
            </div>
          </div>

          {/* Search and filter controls */}
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-slate-400 mb-2">Event name</span>
                <div className="relative">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name"
                    className="w-full rounded-xl bg-[#080b18] border border-white/10 py-3 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-500" />
                </div>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-400 mb-2">Venue</span>
                <div className="relative">
                  <MapPin size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Search by venue"
                    className="w-full rounded-xl bg-[#080b18] border border-white/10 py-3 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-500" />
                </div>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-400 mb-2">Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl bg-[#080b18] border border-white/10 py-3 px-3 text-sm text-white outline-none focus:border-violet-500">
                  <option value="">All categories</option>
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-400 mb-2">From date</span>
                  <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full min-w-0 rounded-xl bg-[#080b18] border border-white/10 py-3 px-2 text-xs sm:text-sm text-white outline-none focus:border-violet-500" />
                </label>
                <label className="block">
                  <span className="block text-xs font-medium text-slate-400 mb-2">To date</span>
                  <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)}
                    className="w-full min-w-0 rounded-xl bg-[#080b18] border border-white/10 py-3 px-2 text-xs sm:text-sm text-white outline-none focus:border-violet-500" />
                </label>
              </div>
              <label className="block">
                <span className="block text-xs font-medium text-slate-400 mb-2">Minimum price (₹)</span>
                <input type="number" min="0" step="0.01" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0"
                  className="w-full rounded-xl bg-[#080b18] border border-white/10 py-3 px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-500" />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-400 mb-2">Maximum price (₹)</span>
                <input type="number" min="0" step="0.01" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="No limit"
                  className="w-full rounded-xl bg-[#080b18] border border-white/10 py-3 px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-500" />
              </label>
              <div className="flex items-end">
                <button type="button" onClick={clearFilters}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 py-3 px-4 text-sm font-semibold text-slate-300 hover:bg-white/10 transition">
                  <RotateCcw size={16} /> Clear filters
                </button>
              </div>
            </div>
            {minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice) && (
              <p className="text-sm text-red-300 mt-3">Minimum price cannot be greater than maximum price.</p>
            )}
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="py-20 text-center">
              <LoaderCircle className="w-10 h-10 text-violet-400 animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Finding exciting events...</p>
            </div>
          )}

          {/* Error */}
          {isError && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
              <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <h3 className="font-bold text-lg">Couldn't load events</h3>
              <p className="text-slate-400 text-sm mt-2 mb-5">
                Please check your connection and try again.
              </p>
              <button
                onClick={() => refetch()}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Event cards */}
          {!isLoading && !isError && featuredEvents.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEvents.map((event, index) => (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  whileHover={{ y: -7 }}
                  className="group rounded-2xl overflow-hidden border border-white/10 bg-[#111629] hover:border-violet-400/40 transition-all duration-300 shadow-xl shadow-black/10"
                >
                  {/* Poster */}
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-violet-900 via-indigo-900 to-slate-900">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.name || "Event poster"}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Ticket size={54} className="text-white/30" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#111629] via-transparent to-black/10" />

                    <span className="absolute top-4 left-4 bg-black/40 backdrop-blur-md border border-white/10 text-violet-200 text-xs font-semibold px-3 py-1.5 rounded-full">
                      {event.category || "EVENT"}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <h3 className="text-xl font-bold line-clamp-1 group-hover:text-violet-300 transition">
                      {event.name}
                    </h3>

                    <div className="space-y-3 mt-4">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <CalendarDays size={17} className="text-violet-400 shrink-0" />
                        <span>{formatDate(event.eventDateTime)}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <MapPin size={17} className="text-violet-400 shrink-0" />
                        <span className="line-clamp-1">
                          {event.venue || "Venue to be announced"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Ticket size={17} className="text-violet-400 shrink-0" />
                        <span>
                          {event.availableSeats ?? 0} seats available
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-white/10 mt-5 pt-5">
                      <div>
                        <p className="text-xs text-slate-500">Ticket price</p>
                        <p className="text-xl font-extrabold text-violet-300 mt-1">
                          ₹{Number(event.ticketPrice || 0).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <Link
                        to={`/events/${event.id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-sm font-semibold transition"
                      >
                        View Event
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}

          {/* No results */}
          {!isLoading &&
            !isError &&
            featuredEvents.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] py-16 px-5 text-center">
                <Search size={38} className="text-slate-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold">
                  {search ? "No matching events found" : "No upcoming events yet"}
                </h3>
                <p className="text-slate-400 mt-2">
                  {hasFilters
                    ? "Try changing your search or filter criteria."
                    : "Please check back soon for new events."}
                </p>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="mt-5 text-violet-300 hover:text-violet-200 font-semibold"
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}

          {/* More events */}
          {!isLoading && !isError && filteredEvents.length > 6 && (
            <div className="text-center mt-9">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-violet-300 hover:text-violet-200 font-semibold"
              >
                Explore all events
                <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Bottom booking banner */}
      <section className="px-4 sm:px-8 lg:px-12 pb-14 pt-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-7xl mx-auto rounded-3xl border border-violet-400/20 bg-gradient-to-r from-violet-700/25 via-indigo-700/20 to-transparent p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div>
            <p className="text-violet-300 text-sm font-semibold mb-2">
              YOUR PLANS, ALL IN ONE PLACE
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Ready for your next experience?
            </h2>
            <p className="text-slate-400 mt-2">
              Keep track of your tickets and upcoming events.
            </p>
          </div>

          <Link
            to="/my-bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-slate-950 hover:bg-violet-100 px-6 py-3.5 font-bold transition shrink-0"
          >
            View My Bookings
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}

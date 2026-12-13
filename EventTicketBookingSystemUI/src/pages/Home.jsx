
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Ticket,
  Sparkles,
  MapPin,
  ShieldCheck,
  Search,
  Zap,
  Music2,
  PartyPopper,
} from "lucide-react";
import { Link } from "react-router-dom";

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

const features = [
  {
    icon: Search,
    title: "Discover Events",
    description:
      "Explore concerts, conferences, sports, theatre and exciting experiences.",
  },
  {
    icon: Ticket,
    title: "Easy Booking",
    description:
      "Choose your tickets, check availability and reserve your seats easily.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Experience",
    description:
      "Enjoy a reliable booking experience with secure account authentication.",
  },
];

export default function Home() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const explorePath = token
    ? role === "ADMIN"
      ? "/admin/dashboard"
      : "/user/dashboard"
    : "/login";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080817] text-white">

      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ x: [0, 60, 0], y: [0, 45, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-purple-700/20 blur-[120px]"
        />

        <motion.div
          animate={{ x: [0, -50, 0], y: [0, 50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-32 top-52 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]"
        />

        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:55px_55px]" />
      </div>

      {/* Hero */}
      <section className="relative mx-auto grid min-h-[690px] max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-12">

        <motion.div
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.15 }}
          className="z-10"
        >
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.7 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-200"
          >
            <Sparkles size={16} className="text-purple-300" />
            Every moment deserves a great experience
          </motion.div>

          <motion.h1
            variants={fadeUp}
            transition={{ duration: 0.8 }}
            className="max-w-2xl text-5xl font-black leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Find Your Next
            <span className="block bg-gradient-to-r from-purple-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
              Unforgettable
            </span>
            Experience.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.8 }}
            className="mt-7 max-w-xl text-lg leading-8 text-slate-400"
          >
            From live concerts to exciting sports and inspiring conferences,
            discover events you love and book your tickets in just a few clicks.
          </motion.p>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.8 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <Link
              to={explorePath}
              className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-7 py-4 font-semibold shadow-lg shadow-purple-900/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-purple-500/30"
            >
              Explore Events
              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            {!token && (
              <Link
                to="/register"
                className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-7 py-4 font-semibold text-white transition-all hover:border-purple-400/60 hover:bg-purple-500/10"
              >
                Get Started
              </Link>
            )}
          </motion.div>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.8 }}
            className="mt-12 flex flex-wrap items-center gap-7 text-sm text-slate-400"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-purple-400" />
              Secure booking
            </span>
            <span className="flex items-center gap-2">
              <Zap size={17} className="text-purple-400" />
              Simple experience
            </span>
            <span className="flex items-center gap-2">
              <CalendarDays size={17} className="text-purple-400" />
              Events made easy
            </span>
          </motion.div>
        </motion.div>

        {/* Animated visual */}
        <div className="relative mx-auto flex h-[440px] w-full max-w-[500px] items-center justify-center">

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
            className="absolute h-[390px] w-[390px] rounded-full border border-dashed border-purple-400/20"
          />

          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="absolute h-[310px] w-[310px] rounded-full border border-indigo-400/20"
          />

          <motion.div
            animate={{ y: [0, -15, 0], rotate: [-2, 2, -2] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10 w-[300px] rounded-3xl border border-white/15 bg-gradient-to-br from-[#24204b] via-[#17152f] to-[#10101f] p-6 shadow-2xl shadow-purple-950/60 sm:w-[340px]"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-purple-300">
                  Eventra Experience
                </p>
                <h2 className="mt-2 text-xl font-bold">Your next adventure</h2>
              </div>
              <div className="rounded-xl bg-purple-500/20 p-3 text-purple-300">
                <Ticket size={25} />
              </div>
            </div>

            <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600 via-fuchsia-700 to-indigo-800">
              <motion.div
                animate={{ scale: [1, 1.15, 1], rotate: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
              >
                <PartyPopper size={95} strokeWidth={1.1} className="text-white/90" />
              </motion.div>
              <div className="absolute bottom-4 left-4">
                <span className="rounded-full border border-white/30 bg-black/20 px-3 py-1 text-xs backdrop-blur-md">
                  MAKE MEMORIES
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Discover something amazing</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin size={13} /> Events around you
                </p>
              </div>
              <div className="rounded-full bg-purple-500 p-3">
                <ArrowRight size={19} />
              </div>
            </div>

            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: ["20%", "85%", "20%"] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="h-full rounded-full bg-gradient-to-r from-purple-400 to-fuchsia-400"
              />
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute right-0 top-12 z-20 rounded-2xl border border-white/10 bg-[#19172f]/90 p-4 shadow-xl backdrop-blur-xl"
          >
            <Music2 className="mb-2 text-fuchsia-400" size={23} />
            <p className="text-sm font-bold">Live Events</p>
            <p className="text-xs text-slate-400">Feel the moment</p>
          </motion.div>

          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 4.5, repeat: Infinity }}
            className="absolute bottom-12 left-0 z-20 rounded-2xl border border-white/10 bg-[#19172f]/90 p-4 shadow-xl backdrop-blur-xl"
          >
            <Ticket className="mb-2 text-purple-400" size={23} />
            <p className="text-sm font-bold">Easy Booking</p>
            <p className="text-xs text-slate-400">Just a few clicks</p>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="relative border-t border-white/10 bg-[#0d0c20]/80 px-6 py-24">
        <div className="mx-auto max-w-7xl">

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-purple-400">
              The Eventra Advantage
            </p>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything you need for
              <span className="text-purple-400"> great experiences.</span>
            </h2>
            <p className="mt-4 leading-7 text-slate-400">
              A simple and convenient way to explore events and manage your bookings.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  whileHover={{ y: -8 }}
                  className="group rounded-2xl border border-white/10 bg-white/[0.035] p-8 transition-colors duration-300 hover:border-purple-400/40 hover:bg-purple-500/[0.07]"
                >
                  <div className="mb-6 inline-flex rounded-2xl bg-purple-500/15 p-4 text-purple-300 transition-all duration-300 group-hover:bg-purple-500 group-hover:text-white">
                    <Icon size={28} />
                  </div>

                  <h3 className="mb-3 text-xl font-bold">
                    {feature.title}
                  </h3>

                  <p className="leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden px-6 py-24">
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[100px]" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-4xl rounded-3xl border border-purple-400/20 bg-gradient-to-br from-[#21183f] to-[#111127] px-7 py-14 text-center shadow-2xl shadow-purple-950/30 sm:px-14"
        >
          <Sparkles className="mx-auto mb-5 text-purple-300" size={35} />

          <h2 className="text-3xl font-black sm:text-5xl">
            Your next great moment
            <span className="block mt-2 text-purple-400">starts here.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
            Explore exciting experiences and make every event memorable.
            Start discovering today.
          </p>

          <Link
            to={explorePath}
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-[#17132f] transition-all hover:-translate-y-1 hover:bg-purple-100"
          >
            Explore Now <ArrowRight size={19} />
          </Link>
        </motion.div>
      </section>

     <Footer/>

    </main>
  );
}

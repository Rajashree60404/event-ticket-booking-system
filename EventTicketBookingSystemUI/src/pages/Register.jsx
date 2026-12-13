
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Ticket,
  ShieldCheck,
  CalendarDays,
  Sparkles,
} from "lucide-react";
import api from "../services/api";

const registerSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(3, "Name must contain at least 3 characters")
    .max(50, "Name cannot exceed 50 characters")
    .required("Full name is required"),

  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email address is required"),

  password: Yup.string()
    .min(8, "Password must contain at least 8 characters")
    .matches(/[A-Za-z]/, "Password must contain a letter")
    .matches(/[0-9]/, "Password must contain a number")
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerMutation = useMutation({
  mutationFn: async (values) => {
    const requestData = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
    };

    console.log("Sending registration data:", requestData);
    console.log("API URL:", api.defaults.baseURL + "/auth/register");

    const response = await api.post("/auth/register", requestData);

    console.log("Backend response:", response.data);

    return response.data;
  },

  onSuccess: () => {
    navigate("/login", {
      replace: true,
      state: { registered: true },
    });
  },

  onError: (error) => {
    console.error("Registration error:", error);
    console.error("Backend response:", error.response?.data);
  },
});

  const inputClass =
    "w-full bg-white/[0.06] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-white placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-violet-400 focus:bg-white/[0.09] focus:ring-4 focus:ring-violet-500/10";

  return (
    <div className="min-h-screen bg-[#080b18] text-white flex items-center justify-center px-4 py-10 relative overflow-hidden">

      {/* Background effects */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-6xl grid lg:grid-cols-2 bg-[#111528] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
      >

        {/* Left promotional section */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-violet-700 via-indigo-800 to-[#111528] relative overflow-hidden">

          <div className="absolute w-80 h-80 bg-purple-400/20 rounded-full blur-3xl -top-20 -right-20" />
          <div className="absolute w-72 h-72 bg-indigo-300/10 rounded-full blur-3xl bottom-0 -left-20" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                <Ticket size={24} />
              </div>
              <span className="text-2xl font-bold tracking-wide">
                Eventra
              </span>
            </Link>
          </div>

          <div className="relative z-10 my-14">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-16 h-16 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center mb-8"
            >
              <Sparkles size={32} />
            </motion.div>

            <h1 className="text-5xl font-extrabold leading-tight mb-6">
              Your next
              <br />
              great experience
              <br />
              <span className="text-violet-200">starts here.</span>
            </h1>

            <p className="text-indigo-100/80 text-lg leading-8 max-w-md">
              Discover exciting events, explore new experiences and
              make memories worth sharing.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <CalendarDays size={20} />
                </div>
                <span className="text-sm text-indigo-100">
                  Discover events happening around you
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Ticket size={20} />
                </div>
                <span className="text-sm text-indigo-100">
                  Book tickets for your favourite events
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <span className="text-sm text-indigo-100">
                  Enjoy a secure account experience
                </span>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-sm text-indigo-200/60">
            © 2026 Eventra. All rights reserved.
          </p>
        </div>

        {/* Registration form */}
        <div className="p-7 sm:p-10 lg:p-14 flex flex-col justify-center">

          <div className="lg:hidden mb-9">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center">
                <Ticket size={22} />
              </div>
              <span className="text-2xl font-bold">Eventra</span>
            </Link>
          </div>

          <div className="mb-8">
            <p className="text-violet-400 text-sm font-semibold tracking-widest uppercase mb-3">
              Create your account
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold mb-3">
              Join Eventra
            </h2>

            <p className="text-slate-400">
              Create your account and start exploring amazing events.
            </p>
          </div>

          {registerMutation.isError && (
            <div className="mb-5 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-300 text-sm">
              {registerMutation.error?.response?.data?.message ||
                "Registration failed. Please try again."}
            </div>
          )}

          <Formik
            initialValues={{
              name: "",
              email: "",
              password: "",
              confirmPassword: "",
            }}
            validationSchema={registerSchema}
            onSubmit={(values) => registerMutation.mutate(values)}
          >
            {({ touched, errors }) => (
              <Form className="space-y-5">

                {/* Full name */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Full name
                  </label>

                  <div className="relative">
                    <User
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <Field
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>

                  <ErrorMessage
                    name="name"
                    component="p"
                    className="text-red-400 text-xs mt-2"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <Field
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>

                  <ErrorMessage
                    name="email"
                    component="p"
                    className="text-red-400 text-xs mt-2"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <Field
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>

                  <ErrorMessage
                    name="password"
                    component="p"
                    className="text-red-400 text-xs mt-2"
                  />
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Confirm password
                  </label>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <Field
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter your password"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  <ErrorMessage
                    name="confirmPassword"
                    component="p"
                    className="text-red-400 text-xs mt-2"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="w-full flex items-center justify-center gap-3 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 font-semibold shadow-lg shadow-violet-900/30 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed group"
                >
                  {registerMutation.isPending ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight
                        size={19}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </>
                  )}
                </button>
              </Form>
            )}
          </Formik>

          <div className="flex items-center gap-4 my-7">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-xs text-slate-500">ALREADY A MEMBER?</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          <p className="text-center text-slate-400 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-violet-400 hover:text-violet-300 font-semibold transition-colors"
            >
              Sign in
            </Link>
          </p>

        </div>
      </motion.div>
    </div>
  );
};

export default Register;

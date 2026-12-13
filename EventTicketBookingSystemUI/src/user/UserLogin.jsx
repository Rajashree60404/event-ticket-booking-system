
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { motion } from "framer-motion";
import {
  Ticket,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import api from "../services/api";

const loginSchema = Yup.object({
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .required("Password is required"),
});

export default function UserLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const loginMutation = useMutation({
    mutationFn: async (values) => {
      const response = await api.post("/auth/login", values);
      return response.data;
    },

    onSuccess: (data) => {
      // Only USER accounts can use this login page.
      if (data.role !== "USER") {
        setLoginError(
          "This account is not a user account. Please use the admin login."
        );
        return;
      }

      if (!data.token) {
        setLoginError("Login failed: authentication token was not received.");
        return;
      }

      // Store authenticated user details.
      localStorage.setItem("token", data.token);
      localStorage.setItem("name", data.name || "");
      localStorage.setItem("email", data.email || "");
      localStorage.setItem("role", data.role);

      // Always redirect users to their dashboard.
      navigate("/user/dashboard", { replace: true });
    },

    onError: (error) => {
      setLoginError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Invalid email or password. Please try again."
      );
    },
  });

  return (
    <div className="min-h-screen bg-[#080b18] text-white flex items-center justify-center px-4 py-10 relative overflow-hidden">

      {/* Background effects */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px]" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center justify-center gap-2 mb-8"
        >
          <div className="w-11 h-11 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
            <Ticket size={23} />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">
            Event<span className="text-violet-400">ra</span>
          </span>
        </Link>

        {/* Login card */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-xl p-7 sm:p-9 shadow-2xl">

          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-400/20 text-violet-300 text-xs font-semibold mb-5">
              <Sparkles size={14} />
              USER ACCOUNT
            </div>

            <h1 className="text-3xl font-extrabold mb-3">
              Welcome back!
            </h1>

            <p className="text-slate-400 text-sm">
              Sign in to discover events and manage your tickets.
            </p>
          </div>

          {loginError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 text-sm flex items-start gap-2"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </motion.div>
          )}

          <Formik
            initialValues={{
              email: "",
              password: "",
            }}
            validationSchema={loginSchema}
            onSubmit={(values) => {
              setLoginError("");
              loginMutation.mutate({
                email: values.email.trim(),
                password: values.password,
              });
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-5">

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <Field
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full bg-[#0c1123] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-slate-600 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition"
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
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <Field
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="w-full bg-[#0c1123] border border-white/10 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder:text-slate-600 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <ErrorMessage
                    name="password"
                    component="p"
                    className="text-red-400 text-xs mt-2"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loginMutation.isPending || isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-lg shadow-violet-600/20 transition-all duration-300 hover:-translate-y-0.5"
                >
                  {loginMutation.isPending ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Login to your account
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </Form>
            )}
          </Formik>

          <div className="relative my-7">
            <div className="border-t border-white/10" />
            <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-[#111629] px-3 text-xs text-slate-500">
              NEW HERE?
            </span>
          </div>

          <p className="text-center text-sm text-slate-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-violet-400 hover:text-violet-300 font-semibold transition"
            >
              Create account
            </Link>
          </p>
        </div>

        {/* Admin login link */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Are you an administrator?{" "}
          <Link
            to="/admin/login"
            className="text-slate-300 hover:text-violet-400 font-semibold transition"
          >
            Admin Login
          </Link>
        </p>

        <p className="text-center text-xs text-slate-600 mt-5">
          © {new Date().getFullYear()} Eventra. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}


import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { motion } from 'framer-motion';

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Ticket,
  Sparkles,
  ShieldCheck,
  CalendarDays,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import api from '../services/api';

const validationSchema = Yup.object({
  email: Yup.string()
    .email('Enter a valid email address')
    .required('Email is required'),

  password: Yup.string()
    .required('Password is required'),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    },

    onSuccess: (data) => {
      // Save authentication details
      localStorage.setItem('token', data.token);
      localStorage.setItem('name', data.name);
      localStorage.setItem('email', data.email);
      localStorage.setItem('role', data.role);

      // Clear old cached data from previous session
      queryClient.clear();

      // Redirect according to backend role
      if (data.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (data.role === 'USER') {
        navigate(location.state?.from?.pathname || '/', {
          replace: true,
        });
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('name');
        localStorage.removeItem('email');
        localStorage.removeItem('role');
        navigate('/login', { replace: true });
      }
    },
  });

  const handleLogin = (values) => {
    loginMutation.mutate({
      email: values.email.trim(),
      password: values.password,
    });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b14] px-4 py-8">

      {/* Background effects */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

      {/* Main container */}

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 grid w-full max-w-[1050px] overflow-hidden rounded-[28px] border border-white/10 bg-[#111522] shadow-2xl shadow-black/40 lg:grid-cols-2"
      >

        {/* Left visual panel */}

        <div className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#38216b] via-[#291a51] to-[#101b38] p-10 lg:flex">

          <div className="absolute -right-20 top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-10 top-32 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-purple-500/20 blur-3xl" />

          {/* Logo */}

          <Link to="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-lg">
              <Ticket size={25} className="text-white" />
            </div>

            <span className="font-['Outfit'] text-3xl font-extrabold text-white">
              Event<span className="text-purple-300">ra</span>
            </span>
          </Link>

          {/* Main content */}

          <div className="relative z-10">

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="mb-9 flex h-48 w-48 items-center justify-center rounded-[40px] border border-white/15 bg-white/[0.07] shadow-2xl backdrop-blur-xl"
            >
              <div className="flex h-32 w-32 items-center justify-center rounded-[30px] bg-gradient-to-br from-purple-400 to-indigo-500 shadow-xl shadow-purple-900/40">
                <CalendarDays size={65} className="text-white" />
              </div>

              <Sparkles
                size={27}
                className="absolute right-4 top-4 text-purple-200"
              />
            </motion.div>

            <h1 className="font-['Outfit'] text-4xl font-extrabold leading-tight text-white xl:text-5xl">
              Every great
              <br />
              experience starts
              <br />
              <span className="text-purple-300">
                with a moment.
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-base leading-7 text-purple-100/70">
              Discover incredible events, connect with people
              and make memories that last forever.
            </p>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                {['A', 'S', 'R', 'M'].map((letter, index) => (
                  <div
                    key={index}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#302052] bg-gradient-to-br from-purple-300 to-indigo-400 text-xs font-bold text-purple-950"
                  >
                    {letter}
                  </div>
                ))}
              </div>

              <p className="text-xs text-purple-100/70">
                Discover. Experience. Celebrate.
              </p>
            </div>
          </div>

          <p className="relative z-10 text-xs text-purple-200/50">
            © {new Date().getFullYear()} Eventra. All rights reserved.
          </p>
        </div>

        {/* Right login panel */}

        <div className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-10 xl:px-14">

          <div className="w-full max-w-[390px]">

            {/* Mobile logo */}

            <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 p-2.5">
                <Ticket size={22} />
              </div>

              <span className="font-['Outfit'] text-2xl font-extrabold">
                Event<span className="text-purple-400">ra</span>
              </span>
            </Link>

            <div className="mb-8">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1.5 text-xs font-semibold text-purple-300">
                <Sparkles size={14} />
                WELCOME BACK
              </div>

              <h2 className="font-['Outfit'] text-3xl font-extrabold text-white sm:text-4xl">
                Sign in to
                <br />
                your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-400">
                Enter your credentials to continue your
                Eventra experience.
              </p>
            </div>

            {/* Error message */}

            {loginMutation.isError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />

                <span>
                  {loginMutation.error?.response?.data?.message ||
                    'Login failed. Please check your credentials and try again.'}
                </span>
              </motion.div>
            )}

            <Formik
              initialValues={{
                email: '',
                password: '',
              }}
              validationSchema={validationSchema}
              onSubmit={handleLogin}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-5">

                  {/* Email */}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-300">
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                      />

                      <Field
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="w-full rounded-xl border border-white/10 bg-[#0b0f1a] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10"
                      />
                    </div>

                    <ErrorMessage
                      name="email"
                      component="p"
                      className="mt-2 text-xs text-red-400"
                    />
                  </div>

                  {/* Password */}

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm font-semibold text-gray-300">
                        Password
                      </label>
                    </div>

                    <div className="relative">
                      <Lock
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                      />

                      <Field
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className="w-full rounded-xl border border-white/10 bg-[#0b0f1a] py-4 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-purple-300"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>

                    <ErrorMessage
                      name="password"
                      component="p"
                      className="mt-2 text-xs text-red-400"
                    />
                  </div>

                  {/* Submit */}

                  <motion.button
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loginMutation.isPending || isSubmitting}
                    className="mt-3 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-4 text-sm font-bold text-white shadow-lg shadow-purple-900/30 transition hover:from-purple-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loginMutation.isPending ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight size={19} />
                      </>
                    )}
                  </motion.button>

                </Form>
              )}
            </Formik>

            {/* Register link */}

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-400">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="font-bold text-purple-400 transition hover:text-purple-300"
                >
                  Create Account
                </Link>
              </p>
            </div>

            {/* Security */}

            <div className="mt-9 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-6 text-xs text-gray-500">
              <ShieldCheck size={16} className="text-emerald-400" />
              Secure authentication powered by Eventra
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}

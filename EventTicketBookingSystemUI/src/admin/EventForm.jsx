
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import * as Yup from "yup";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CalendarDays,
  MapPin,
  Tag,
  Ticket,
  ImagePlus,
  ArrowLeft,
  Save,
  LoaderCircle,
  X,
} from "lucide-react";

import api from "../services/api";

const validationSchema = Yup.object({
  eventCode: Yup.string().trim().required("Event code is required"),
  name: Yup.string().trim().required("Event name is required"),
  venue: Yup.string().trim().required("Venue is required"),
  category: Yup.string().required("Please select a category"),
  eventDateTime: Yup.string().required("Event date and time are required"),
  ticketPrice: Yup.number()
    .typeError("Enter a valid ticket price")
    .min(0, "Price cannot be negative")
    .required("Ticket price is required"),
  totalSeats: Yup.number()
    .typeError("Enter a valid seat count")
    .integer("Seats must be a whole number")
    .min(1, "At least one seat is required")
    .required("Total seats are required"),
});

export default function EventForm({ initialEvent = null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isEditing = Boolean(initialEvent);

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(initialEvent?.imageUrl || "");

  const mutation = useMutation({
    mutationFn: async ({ values, image }) => {
      const formData = new FormData();

      const eventData = {
        eventCode: values.eventCode.trim(),
        name: values.name.trim(),
        venue: values.venue.trim(),
        category: values.category,
        eventDateTime: values.eventDateTime,
        ticketPrice: Number(values.ticketPrice),
        totalSeats: Number(values.totalSeats),
      };

      formData.append(
        "event",
        new Blob([JSON.stringify(eventData)], {
          type: "application/json",
        })
      );

      if (image) {
        formData.append("image", image);
      }

      if (isEditing) {
        return api.put(`/events/${initialEvent.id}`, formData);
      }

      return api.post("/events", formData);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });

      toast.success(
        isEditing
          ? "Event updated successfully!"
          : "Event created successfully!"
      );

      navigate("/admin/dashboard");
    },

    onError: (error) => {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Something went wrong. Please try again.";

      toast.error(message);
    },
  });

  const formik = useFormik({
    initialValues: {
      eventCode: initialEvent?.eventCode || "",
      name: initialEvent?.name || "",
      venue: initialEvent?.venue || "",
      category: initialEvent?.category || "",
      eventDateTime: initialEvent?.eventDateTime
        ? initialEvent.eventDateTime.slice(0, 16)
        : "",
      ticketPrice: initialEvent?.ticketPrice ?? "",
      totalSeats:
        initialEvent?.totalSeats ??
        initialEvent?.availableSeats ??
        "",
    },
    validationSchema,
    onSubmit: (values) => {
      mutation.mutate({
        values,
        image: selectedImage,
      });
    },
  });

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setSelectedImage(null);
    setPreview("");
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  const errorClass = "mt-1 text-xs text-red-400";

  const fieldError = (field) =>
    formik.touched[field] && formik.errors[field] ? (
      <p className={errorClass}>{formik.errors[field]}</p>
    ) : null;

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <motion.button
          type="button"
          whileHover={{ x: -4 }}
          onClick={() => navigate("/admin/dashboard")}
          className="mb-7 flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl shadow-black/20"
        >
          <div className="border-b border-slate-800 bg-gradient-to-r from-violet-600/20 to-indigo-600/10 px-6 py-7 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-violet-600/20 p-3 text-violet-400">
                <Ticket size={26} />
              </div>

              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  {isEditing ? "Update Event" : "Create New Event"}
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  {isEditing
                    ? "Update your event details."
                    : "Add a new event and make it available for booking."}
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={formik.handleSubmit}
            className="space-y-7 p-6 sm:p-8"
          >
            {/* Event details */}
            <div>
              <h2 className="mb-5 text-lg font-semibold">
                Event Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Event Code</label>
                  <input
                    name="eventCode"
                    placeholder="Example: EVT001"
                    className={inputClass}
                    value={formik.values.eventCode}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {fieldError("eventCode")}
                </div>

                <div>
                  <label className={labelClass}>Event Name</label>
                  <input
                    name="name"
                    placeholder="Enter event name"
                    className={inputClass}
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {fieldError("name")}
                </div>

                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <MapPin size={15} />
                      Venue
                    </span>
                  </label>
                  <input
                    name="venue"
                    placeholder="Enter event venue"
                    className={inputClass}
                    value={formik.values.venue}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {fieldError("venue")}
                </div>

                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <Tag size={15} />
                      Category
                    </span>
                  </label>
                  <select
                    name="category"
                    className={inputClass}
                    value={formik.values.category}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Select category</option>
                    <option value="CONCERT">Concert</option>
                    <option value="CONFERENCE">Conference</option>
                    <option value="SPORTS">Sports</option>
                    <option value="THEATRE">Theatre</option>
                    <option value="OTHER">Other</option>
                  </select>
                  {fieldError("category")}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      Event Date and Time
                    </span>
                  </label>
                  <input
                    type="datetime-local"
                    name="eventDateTime"
                    className={inputClass}
                    value={formik.values.eventDateTime}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {fieldError("eventDateTime")}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800" />

            {/* Ticket information */}
            <div>
              <h2 className="mb-5 text-lg font-semibold">
                Ticket Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Ticket Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="ticketPrice"
                    placeholder="Enter ticket price"
                    className={inputClass}
                    value={formik.values.ticketPrice}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {fieldError("ticketPrice")}
                </div>

                <div>
                  <label className={labelClass}>Total Seats</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    name="totalSeats"
                    placeholder="Enter total seats"
                    className={inputClass}
                    value={formik.values.totalSeats}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {fieldError("totalSeats")}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800" />

            {/* Poster upload */}
            <div>
              <h2 className="mb-2 text-lg font-semibold">
                Event Poster
                <span className="ml-2 text-xs font-normal text-slate-500">
                  Optional
                </span>
              </h2>

              <p className="mb-4 text-sm text-slate-400">
                Upload an attractive poster for your event. JPG, PNG or WEBP,
                maximum 5 MB.
              </p>

              {preview ? (
                <div className="relative max-w-sm overflow-hidden rounded-2xl border border-slate-700">
                  <img
                    src={preview}
                    alt="Event poster preview"
                    className="h-56 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white transition hover:bg-red-600"
                    aria-label="Remove poster"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 px-5 py-10 text-center transition hover:border-violet-500 hover:bg-violet-500/5">
                  <div className="mb-3 rounded-full bg-violet-500/15 p-4 text-violet-400">
                    <ImagePlus size={28} />
                  </div>

                  <span className="font-medium text-slate-200">
                    Click to upload event poster
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    JPG, PNG or WEBP (max 5 MB)
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate("/admin/dashboard")}
                className="rounded-xl border border-slate-700 px-6 py-3 font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-3 font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    {isEditing ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {isEditing ? "Update Event" : "Create Event"}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

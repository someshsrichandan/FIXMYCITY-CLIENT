import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Camera,
  AlertTriangle,
  X,
  Circle,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { createIssue } from "../services/api";
import { addFeedbackNotification } from "../services/mockApi";

interface ReportForm {
  title: string;
  description: string;
  urgency: string;
  location: string;
  category?:
    | "roads_infrastructure"
    | "garbage_collection"
    | "water_supply"
    | "electricity"
    | "street_lights"
    | "drainage"
    | "parks_gardens"
    | "others";
}

const ReportIssuePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ReportForm>({ defaultValues: { title: "" } });
  // single-file states removed in favor of multiple-files
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraFacing, setCameraFacing] = useState<"user" | "environment">(
    "user"
  );
  const [coordinates, setCoordinates] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const urgencyLevels = [
    { value: "low", label: "Low", color: "text-green-600" },
    { value: "medium", label: "Medium", color: "text-yellow-600" },
    { value: "high", label: "High", color: "text-red-600" },
    { value: "critical", label: "Critical", color: "text-red-800" },
  ];

  const categories = [
    { value: "roads_infrastructure", label: "Roads & Infrastructure" },
    { value: "garbage_collection", label: "Garbage Collection" },
    { value: "water_supply", label: "Water Supply" },
    { value: "electricity", label: "Electricity" },
    { value: "street_lights", label: "Street Lights" },
    { value: "drainage", label: "Drainage" },
    { value: "parks_gardens", label: "Parks & Gardens" },
    { value: "others", label: "Others" },
  ];

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  const onSubmit = async (data: ReportForm) => {
    setIsSubmitting(true);
    try {
  const created = await createIssue({
    title: data.title,
    description: data.description || "",
  urgency: data.urgency as "low" | "medium" | "high" | "critical",
        location: data.location,
  coordinates: coordinates || undefined, // Include coordinates if available
        category: data.category,
        files: selectedFiles.length ? selectedFiles : undefined,
      });
      // Create a feedback notification pointing to the created issue
      const issueId = (created && (created._id || created.id)) as
        | string
        | undefined;
      if (issueId) {
        await addFeedbackNotification(
          issueId,
          `Was the issue "${data.title}" resolved?`
        );
      }
      alert("Issue reported successfully! We will review your submission.");
      navigate("/");
    } catch (e) {
      console.error(e);
      alert("Failed to submit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    setSelectedFiles((s) => [...s, ...files]);
    const previews = files.map((f) => URL.createObjectURL(f));
    setSelectedImages((s) => [...s, ...previews]);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const openCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          "Camera not supported in this browser. Use device capture below."
        );
        return;
      }
      // Clear any previous preview image/file when reopening camera
      // Clear any previous preview images/files when reopening camera
      selectedImages.forEach((url) => {
        try {
          if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
        } catch (err) {
          console.warn("Failed to revoke object URL", err);
        }
      });
      setSelectedImages([]);
      setSelectedFiles([]);

      let stream: MediaStream | null = null;
      // Try requested facing mode first, with exact if possible
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { exact: cameraFacing } },
          audio: false,
        });
      } catch {
        // Fallback to ideal
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: cameraFacing } },
          audio: false,
        });
      }
      streamRef.current = stream;
      setIsCameraOpen(true);
    } catch (err) {
      console.error(err);
      setCameraError(
        "Unable to access camera. Please allow permissions or use device capture."
      );
    }
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    // Ensure we have dimensions; if not, try bounding box or fallback
    let width = video.videoWidth;
    let height = video.videoHeight;
    if (!width || !height) {
      const rect = video.getBoundingClientRect();
      width = Math.max(640, Math.floor(rect.width));
      height = Math.max(480, Math.floor(rect.height));
    }
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    await new Promise<void>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const file = new File([blob], `issue-${Date.now()}.jpg`, {
              type: blob.type || "image/jpeg",
            });
            setSelectedFiles((s) => [...s, file]);
            const url = URL.createObjectURL(blob);
            setSelectedImages((s) => [...s, url]);
            // After capture, stop camera
            stopCamera();
          }
          resolve();
        },
        "image/jpeg",
        0.9
      );
    });
  };

  useEffect(() => {
    return () => {
      // cleanup on unmount
      stopCamera();
    };
  }, []);

  // Once camera UI is open and ref is present, attach stream and start playback
  useEffect(() => {
    const attach = async () => {
      const video = videoRef.current;
      if (!isCameraOpen || !video || !streamRef.current) return;
      video.srcObject = streamRef.current;
      await new Promise<void>((resolve) => {
        const handler = () => resolve();
        if (video.readyState >= 1) resolve();
        else video.addEventListener("loadedmetadata", handler, { once: true });
      });
      try {
        await video.play();
      } catch {
        // ignore autoplay errors
      }
    };
    attach();
  }, [isCameraOpen]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // Set coordinates
          setCoordinates({ lat, lng });

          // Try to get a human-readable address using reverse geocoding
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
            );
            if (response.ok) {
              const data = await response.json();
              const address =
                data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
              setValue("location", address);
            } else {
              setValue("location", `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            }
          } catch (error) {
            console.error("Reverse geocoding failed:", error);
            setValue("location", `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
          }

          setLocationLoading(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationLoading(false);
          alert("Unable to detect location. Please enter manually.");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50 dark:bg-gray-900 md:pb-0">
      <div className="mx-auto md:max-w-screen-lg">
        {/* Header */}
        <div className="px-4 py-6 bg-white shadow-sm dark:bg-gray-800">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Report an Issue
            </h1>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="px-4 py-6 space-y-6">
          {/* Name removed per request */}

          {/* Category Field */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Category *
            </label>
            <select
              {...register("category", { required: "Please select a category" })}
              className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-white"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-500">{errors.category.message}</p>
            )}
          </motion.div>

          {/* Title Field */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Title *
            </label>
            <input
              {...register("title", { required: "Please enter a title" })}
              type="text"
              placeholder="e.g. Broken streetlight on Main Road"
              className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-white"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
            )}
          </motion.div>

          {/* Description Field */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Describe the issue in detail..."
              className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg resize-none dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-white"
            />
          </motion.div>

          

          {/* Urgency Level */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Urgency Level *
            </label>
            <div className="grid grid-cols-3 gap-3">
              {urgencyLevels.map((level) => {
                const selectedUrgency = watch("urgency");
                const isActive = selectedUrgency === level.value;
                return (
                  <div
                    key={level.value}
                    onClick={() => setValue("urgency", level.value)}
                    className={`p-3 border-2 rounded-lg text-center hover:border-blue-300 transition-colors cursor-pointer ${
                      isActive
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  >
                    <input
                      {...register("urgency", {
                        required: "Please select urgency level",
                      })}
                      type="radio"
                      value={level.value}
                      className="sr-only"
                    />
                    <AlertTriangle
                      className={`mx-auto mb-1 ${level.color}`}
                      size={20}
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {level.label}
                    </span>
                  </div>
                );
              })}
            </div>
            {errors.urgency && (
              <p className="mt-1 text-sm text-red-500">
                {errors.urgency.message}
              </p>
            )}
          </motion.div>

          {/* Image Capture */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Capture Image
            </label>
            <div className="p-6 border-2 border-gray-300 border-dashed rounded-lg dark:border-gray-600">
              {selectedImages.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {selectedImages.map((img, idx) => (
                    <div key={img} className="relative">
                      <img src={img} alt={`Selected ${idx}`} className="object-cover w-full h-24 rounded-lg" />
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedImages[idx]?.startsWith("blob:"))
                            URL.revokeObjectURL(selectedImages[idx]);
                          setSelectedImages((s) => s.filter((_, i) => i !== idx));
                          setSelectedFiles((s) => s.filter((_, i) => i !== idx));
                        }}
                        className="absolute p-1 rounded-full top-1 right-1 bg-white/80"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="space-y-4 text-center">
                {!isCameraOpen ? (
                  <div className="space-y-2">
                    <Camera className="mx-auto mb-2 text-gray-400" size={32} />
                    <button
                      type="button"
                      onClick={openCamera}
                      className="px-4 py-2 text-sm font-medium text-white rounded-lg bg-primary-500 hover:bg-primary-600"
                    >
                      Open Camera
                    </button>
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <span>Facing:</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCameraFacing((f) => (f === "user" ? "environment" : "user"))
                        }
                        className="underline hover:text-gray-800 dark:hover:text-white"
                        title="Toggle front/back camera"
                      >
                        {cameraFacing === "user" ? "Front" : "Back"}
                      </button>
                    </div>
                    {cameraError && <p className="mt-2 text-xs text-red-500">{cameraError}</p>}
                    {/* Fallback: use device camera via file input capture attribute */}
                    <div className="mt-2">
                      <label className="text-sm text-blue-600 underline cursor-pointer dark:text-blue-400">
                        Use device camera / upload images
                        <input type="file" accept="image/*" capture={cameraFacing} onChange={handleImageUpload} className="hidden" multiple />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="relative w-full max-w-sm mx-auto overflow-hidden bg-black rounded-lg aspect-video">
                      <video ref={videoRef} className="object-cover w-full h-full" playsInline muted autoPlay />
                      <canvas ref={canvasRef} className="hidden" />
                      <button type="button" title="Close" onClick={stopCamera} className="absolute p-1 text-gray-800 rounded-full top-2 right-2 bg-white/80 hover:bg-white">
                        <X size={16} />
                      </button>
                      <div className="absolute px-2 py-1 text-xs text-gray-800 rounded top-2 left-2 bg-white/80">
                        {cameraFacing === "user" ? "Front" : "Back"} camera
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <button type="button" onClick={capturePhoto} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
                        <Circle size={16} /> Capture Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          // Switch camera while open
                          setCameraFacing((f) => (f === "user" ? "environment" : "user"));
                          // Re-open camera with new facing after short delay
                          stopCamera();
                          setTimeout(() => {
                            openCamera();
                          }, 100);
                        }}
                        className="px-4 py-2 text-sm font-medium rounded-lg bg-primary-100 hover:bg-primary-200 text-primary-800"
                      >
                        Switch Camera
                      </button>
                      <button type="button" onClick={stopCamera} className="px-4 py-2 text-sm font-medium text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Location */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Location *
            </label>
            <div className="space-y-3">
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={locationLoading}
                className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors ${
                  coordinates
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : "bg-primary-500 hover:bg-primary-600 text-white"
                } ${locationLoading ? "opacity-75 cursor-not-allowed" : ""}`}
              >
                {locationLoading ? (
                  <>
                    <div className="w-5 h-5 border-b-2 border-white rounded-full animate-spin"></div>
                    Getting Location...
                  </>
                ) : coordinates ? (
                  <>
                    <Check size={20} />
                    Location Captured
                  </>
                ) : (
                  <>
                    <MapPin size={20} />
                    Share Live Location
                  </>
                )}
              </button>

              {coordinates && (
                <div className="text-xs text-center text-green-600 dark:text-green-400">
                  📍 Coordinates: {coordinates.lat.toFixed(6)},{" "}
                  {coordinates.lng.toFixed(6)}
                </div>
              )}

              <div className="relative">
                <span className="absolute px-2 text-xs text-gray-500 transform -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 bg-gray-50 dark:bg-gray-900">
                  OR
                </span>
                <div className="border-t border-gray-300 dark:border-gray-600"></div>
              </div>
              <input
                {...register("location", {
                  required: "Please provide location",
                })}
                type="text"
                placeholder="Enter landmark or address"
                className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:ring-2 focus:ring-primary-300 focus:border-transparent dark:text-white"
              />
            </div>
            {errors.location && (
              <p className="mt-1 text-sm text-red-500">
                {errors.location.message}
              </p>
            )}
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="pt-4"
          >
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-6 py-4 text-lg font-semibold text-white transition-colors rounded-lg bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400"
            >
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </button>
          </motion.div>
        </form>
      </div>
    </div>
  );
};

export default ReportIssuePage;

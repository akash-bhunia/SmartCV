import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  User,
  Palette,
  Sliders,
  Mail,
  Calendar,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sun,
  Moon,
  Monitor,
  Check,
  Sparkles,
  Camera,
  Trash2,
  MapPin,
  Phone,
  Globe,
  Code2,
  Briefcase,
  RotateCcw,
} from "lucide-react";
import { updateProfileThunk, logoutThunk } from "../features/auth/authSlice";
import { setTheme } from "../features/theme/themeSlice";
import { addToast } from "../features/toast/toastSlice";

const TEMPLATES = [
  "Classic ATS",
  "Modern Professional",
  "Minimal",
  "Executive",
  "Creative",
  "Developer",
  "Two Column",
  "Elegant",
];

const settingsTabs = [
  { id: "account", label: "Account", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "preferences", label: "Resume Preferences", icon: Sliders },
];

const themeOptions = [
  {
    id: "light",
    title: "Light",
    description: "Clean bright workspace for daytime clarity.",
    icon: Sun,
  },
  {
    id: "dark",
    title: "Dark",
    description: "Low-glare dark interface for focused editing.",
    icon: Moon,
  },
  {
    id: "system",
    title: "System",
    description: "Automatically match your device OS theme.",
    icon: Monitor,
  },
];

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d()\-\s]{7,25}$/;

const normalizeOptionalUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const isValidOptionalUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(normalizeOptionalUrl(trimmed));
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

function SettingsContent({ user }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const themePreference = useSelector((state) => state.theme.preference);
  const resolvedMode = useSelector((state) => state.theme.mode);

  const [activeTab, setActiveTab] = useState("account");

  // Account & Profile state initialized directly from current user
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [location, setLocation] = useState(user?.location || "");
  const [headline, setHeadline] = useState(user?.headline || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [linkedin, setLinkedin] = useState(user?.linkedin || "");
  const [github, setGithub] = useState(user?.github || "");
  const [portfolio, setPortfolio] = useState(user?.portfolio || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Resume Preferences state initialized directly from current user
  const [defaultTemplate, setDefaultTemplate] = useState(
    user?.preferences?.defaultTemplate || "Modern Professional",
  );
  const [defaultTargetRole, setDefaultTargetRole] = useState(
    user?.preferences?.defaultTargetRole || "Software Developer",
  );
  const [autoFillProfile, setAutoFillProfile] = useState(
    user?.preferences?.autoFillProfile ?? true,
  );
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsError, setPrefsError] = useState("");
  const [prefsSuccess, setPrefsSuccess] = useState("");

  const syncFromUser = (currentUser) => {
    setName(currentUser?.name || "");
    setEmail(currentUser?.email || "");
    setPhone(currentUser?.phone || "");
    setLocation(currentUser?.location || "");
    setHeadline(currentUser?.headline || "");
    setBio(currentUser?.bio || "");
    setLinkedin(currentUser?.linkedin || "");
    setGithub(currentUser?.github || "");
    setPortfolio(currentUser?.portfolio || "");
    setAvatar(currentUser?.avatar || "");
    setDefaultTemplate(
      currentUser?.preferences?.defaultTemplate || "Modern Professional",
    );
    setDefaultTargetRole(
      currentUser?.preferences?.defaultTargetRole || "Software Developer",
    );
    setAutoFillProfile(currentUser?.preferences?.autoFillProfile ?? true);
  };

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(""), 3500);
    return () => clearTimeout(timer);
  }, [successMsg]);

  useEffect(() => {
    if (!prefsSuccess) return;
    const timer = setTimeout(() => setPrefsSuccess(""), 3500);
    return () => clearTimeout(timer);
  }, [prefsSuccess]);

  const initials = (name || user?.name || "SC")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not available";

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFormError("");
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setFormError("Please select a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setFormError("Profile photo must be 1.5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };
    reader.onerror = () => {
      setFormError("Could not read the selected image file.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setFormError("");
    setAvatar("");
  };

  const handleCancelChanges = () => {
    setFormError("");
    setSuccessMsg("");
    syncFromUser(user);
    dispatch(
      addToast({
        type: "info",
        message: "Reverted unsaved profile changes.",
      }),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const trimmedLocation = location.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setFormError("Full name must be between 2 and 80 characters.");
      return;
    }

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      setFormError("Please enter a valid phone number.");
      return;
    }

    if (trimmedLocation.length > 120) {
      setFormError("Location cannot exceed 120 characters.");
      return;
    }

    if (!isValidOptionalUrl(linkedin)) {
      setFormError("Please enter a valid LinkedIn URL.");
      return;
    }

    if (!isValidOptionalUrl(github)) {
      setFormError("Please enter a valid GitHub URL.");
      return;
    }

    if (!isValidOptionalUrl(portfolio)) {
      setFormError("Please enter a valid portfolio URL.");
      return;
    }

    setSubmitting(true);
    const result = await dispatch(
      updateProfileThunk({
        name: trimmedName,
        email: normalizedEmail,
        phone: trimmedPhone,
        location: trimmedLocation,
        headline: headline.trim(),
        bio: bio.trim(),
        linkedin: normalizeOptionalUrl(linkedin),
        github: normalizeOptionalUrl(github),
        portfolio: normalizeOptionalUrl(portfolio),
        avatar,
      }),
    );
    setSubmitting(false);

    if (updateProfileThunk.fulfilled.match(result)) {
      syncFromUser(result.payload);
      setSuccessMsg("Account profile saved successfully.");
      dispatch(
        addToast({
          type: "success",
          message: "Profile updated successfully.",
        }),
      );
    } else {
      const msg = result.payload || "Could not update profile.";
      setFormError(msg);
      dispatch(
        addToast({
          type: "error",
          message: msg,
        }),
      );
    }
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    setPrefsError("");
    setPrefsSuccess("");

    const trimmedRole = defaultTargetRole.trim() || "Software Developer";
    if (trimmedRole.length > 120) {
      setPrefsError("Default target role cannot exceed 120 characters.");
      return;
    }

    setSavingPrefs(true);
    const result = await dispatch(
      updateProfileThunk({
        preferences: {
          defaultTemplate,
          defaultTargetRole: trimmedRole,
          autoFillProfile,
        },
      }),
    );
    setSavingPrefs(false);

    if (updateProfileThunk.fulfilled.match(result)) {
      syncFromUser(result.payload);
      setPrefsSuccess("Resume preferences saved.");
      dispatch(
        addToast({
          type: "success",
          message: "Resume preferences updated!",
        }),
      );
    } else {
      const msg = result.payload || "Could not save resume preferences.";
      setPrefsError(msg);
      dispatch(
        addToast({
          type: "error",
          message: msg,
        }),
      );
    }
  };

  const handleThemeSelect = (nextTheme) => {
    dispatch(setTheme(nextTheme));
    dispatch(
      addToast({
        type: "success",
        message: `Theme set to ${nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1)}.`,
      }),
    );
  };

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    dispatch(addToast({ type: "info", message: "Logged out." }));
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/90">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
          Manage your SmartCV account identity, contact &amp; social links,
          appearance, and resume defaults.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <aside
          aria-label="Settings sections"
          className="space-y-1 md:col-span-3"
        >
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 shadow-2xs ring-1 ring-indigo-500/15 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-400/20"
                    : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="space-y-6 md:col-span-9">
          {activeTab === "account" && (
            <>
              <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs lg:flex-row lg:items-center dark:border-slate-800/90 dark:bg-slate-900/90">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br from-indigo-600 to-violet-600 text-base font-bold text-white shadow-sm dark:border-slate-700">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={user?.name || "Profile photo"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                      {user?.name || "SmartCV User"}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span>{user?.email || "No email"}</span>
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>Member since {joinedDate}</span>
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>{avatar ? "Change Photo" : "Upload Photo"}</span>
                      </button>

                      {avatar && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 focus:ring-2 focus:ring-rose-500/20 focus:outline-none dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove Photo</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus:ring-2 focus:ring-rose-500/20 focus:outline-none lg:self-center dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90"
              >
                <div className="border-b border-slate-200/80 pb-4 dark:border-slate-800">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Profile Information
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Update your identity, contact details, bio, and social or
                    portfolio links.
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Full Name *
                    </label>
                    <input
                      id="settings-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Email Address *
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-phone"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>Phone Number</span>
                    </label>
                    <input
                      id="settings-phone"
                      type="tel"
                      maxLength={25}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-location"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>Location</span>
                    </label>
                    <input
                      id="settings-location"
                      type="text"
                      maxLength={120}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Kolkata, West Bengal"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="settings-headline"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Professional Headline
                  </label>
                  <input
                    id="settings-headline"
                    type="text"
                    maxLength={120}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g., Full-Stack MERN Developer"
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="settings-bio"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Short Bio
                  </label>
                  <textarea
                    id="settings-bio"
                    rows={3}
                    maxLength={400}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="A brief note about your background or career focus..."
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="settings-linkedin"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                      <span>LinkedIn URL</span>
                    </label>
                    <input
                      id="settings-linkedin"
                      type="url"
                      maxLength={250}
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-github"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <Code2 className="h-3.5 w-3.5 text-slate-400" />
                      <span>GitHub URL</span>
                    </label>
                    <input
                      id="settings-github"
                      type="url"
                      maxLength={250}
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      placeholder="https://github.com/username"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-portfolio"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      <Globe className="h-3.5 w-3.5 text-slate-400" />
                      <span>Portfolio URL</span>
                    </label>
                    <input
                      id="settings-portfolio"
                      type="url"
                      maxLength={250}
                      value={portfolio}
                      onChange={(e) => setPortfolio(e.target.value)}
                      placeholder="https://yourportfolio.dev"
                      className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800/90">
                  <button
                    type="button"
                    onClick={handleCancelChanges}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Cancel</span>
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>{submitting ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90">
              <div className="border-b border-slate-200/80 pb-4 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Theme Preference
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Choose how SmartCV looks across your browser session.
                  Currently active:{" "}
                  <span className="font-semibold text-slate-700 capitalize dark:text-slate-200">
                    {resolvedMode}
                  </span>{" "}
                  mode.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = themePreference === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleThemeSelect(option.id)}
                      aria-pressed={selected}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition duration-150 focus:ring-2 focus:ring-indigo-500/25 focus:outline-none ${
                        selected
                          ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40 dark:ring-indigo-500"
                          : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-2xs"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>

                      <div className="mt-4">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {option.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {option.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Live Workspace Preview
                </p>
                <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Software Engineer Resume
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        ATS Ready • Updated just now
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                    Active Theme
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "preferences" && (
            <form
              onSubmit={handlePreferencesSubmit}
              noValidate
              className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-slate-800/90 dark:bg-slate-900/90"
            >
              <div className="border-b border-slate-200/80 pb-4 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Resume Creation Defaults
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Pre-select your preferred layout, target role, and profile
                  auto-fill for newly created resumes.
                </p>
              </div>

              {prefsError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{prefsError}</span>
                </div>
              )}

              {prefsSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{prefsSuccess}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pref-template"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Default Template
                  </label>
                  <select
                    id="pref-template"
                    value={defaultTemplate}
                    onChange={(e) => setDefaultTemplate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                  >
                    {TEMPLATES.map((tpl) => (
                      <option key={tpl} value={tpl}>
                        {tpl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-role"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Default Target Role
                  </label>
                  <input
                    id="pref-role"
                    type="text"
                    maxLength={120}
                    value={defaultTargetRole}
                    onChange={(e) => setDefaultTargetRole(e.target.value)}
                    placeholder="Software Developer"
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/90 dark:bg-slate-800/80 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/45 dark:hover:border-slate-700">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Auto-fill Profile Details
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Automatically populate contact info, bio, and links when
                      creating a new resume.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoFillProfile}
                  onChange={(e) => setAutoFillProfile(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800/90">
                <button
                  type="submit"
                  disabled={savingPrefs}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPrefs && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>{savingPrefs ? "Saving..." : "Save Preferences"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const user = useSelector((state) => state.auth.user);
  const contentKey = `${user?._id || "guest"}|${user?.updatedAt || ""}`;

  return <SettingsContent key={contentKey} user={user} />;
}

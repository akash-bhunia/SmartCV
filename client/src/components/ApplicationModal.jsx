import { useState } from "react";
import { useSelector } from "react-redux";
import {
  X,
  Briefcase,
  Building2,
  MapPin,
  IndianRupee,
  Link2,
  Calendar,
  Clock,
  FileText,
  StickyNote,
  Loader2,
} from "lucide-react";
import { APPLICATION_STATUS_LIST } from "../features/applications/applicationsSlice";

const toDateInputValue = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toDateTimeLocalValue = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

function ApplicationModalForm({
  application,
  initialStatus,
  resumes,
  submitting,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(application?._id);

  const [companyName, setCompanyName] = useState(
    application?.companyName || "",
  );
  const [jobTitle, setJobTitle] = useState(application?.jobTitle || "");
  const [status, setStatus] = useState(
    application?.status || initialStatus || "Applied",
  );
  const [salary, setSalary] = useState(application?.salary || "");
  const [location, setLocation] = useState(application?.location || "");
  const [jobLink, setJobLink] = useState(application?.jobLink || "");
  const [applicationDate, setApplicationDate] = useState(
    toDateInputValue(application?.applicationDate),
  );
  const [interviewDate, setInterviewDate] = useState(
    toDateTimeLocalValue(application?.interviewDate),
  );
  const [resumeId, setResumeId] = useState(
    typeof application?.resumeId === "object"
      ? application?.resumeId?._id || ""
      : application?.resumeId || "",
  );
  const [notes, setNotes] = useState(application?.notes || "");
  const [validationError, setValidationError] = useState("");

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setValidationError("");

    const cleanCompany = companyName.trim();
    const cleanTitle = jobTitle.trim();

    if (!cleanCompany) {
      setValidationError("Company name is required.");
      return;
    }

    if (!cleanTitle) {
      setValidationError("Job title is required.");
      return;
    }

    const cleanLink = jobLink.trim();
    if (cleanLink) {
      try {
        const parsed = new URL(cleanLink);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setValidationError("Job link must start with http:// or https://.");
          return;
        }
      } catch {
        setValidationError("Please enter a valid job posting URL.");
        return;
      }
    }

    const payload = {
      companyName: cleanCompany,
      jobTitle: cleanTitle,
      status,
      salary: salary.trim(),
      location: location.trim(),
      jobLink: cleanLink,
      ...(applicationDate
        ? {
            applicationDate: new Date(
              `${applicationDate}T00:00:00`,
            ).toISOString(),
          }
        : {}),
      interviewDate: interviewDate
        ? new Date(interviewDate).toISOString()
        : null,
      resumeId: resumeId || null,
      notes: notes.trim(),
    };

    onSubmit(payload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="application-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-white"
              >
                {isEditing ? "Edit Job Application" : "Add Job Application"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEditing
                  ? "Update stage, interview schedule, linked resume, or notes."
                  : "Track a new role, link a resume version, and schedule interviews."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {validationError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {validationError}
          </div>
        )}

        <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="app-company"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Company Name *</span>
              </label>
              <input
                id="app-company"
                type="text"
                required
                maxLength={140}
                placeholder="e.g., Razorpay, Atlassian"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>

            <div>
              <label
                htmlFor="app-role"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                <span>Job Title *</span>
              </label>
              <input
                id="app-role"
                type="text"
                required
                maxLength={140}
                placeholder="e.g., Full Stack Engineer"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="app-status"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Pipeline Stage
              </label>
              <select
                id="app-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              >
                {APPLICATION_STATUS_LIST.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="app-salary"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                <span>Compensation / CTC</span>
              </label>
              <input
                id="app-salary"
                type="text"
                maxLength={100}
                placeholder="e.g., ₹8–12 LPA"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>

            <div>
              <label
                htmlFor="app-location"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>Location</span>
              </label>
              <input
                id="app-location"
                type="text"
                maxLength={140}
                placeholder="e.g., Bengaluru / Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="app-resume"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <span>Linked Resume</span>
              </label>
              <select
                id="app-resume"
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              >
                <option value="">No linked resume</option>
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>
                    {resume.title} ({resume.targetRole})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="app-link"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Link2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Job Posting URL</span>
              </label>
              <input
                id="app-link"
                type="url"
                maxLength={500}
                placeholder="https://careers.company.com/job-id"
                value={jobLink}
                onChange={(e) => setJobLink(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="app-applied-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Application Date</span>
              </label>
              <input
                id="app-applied-date"
                type="date"
                value={applicationDate}
                onChange={(e) => setApplicationDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>

            <div>
              <label
                htmlFor="app-interview-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>Interview Reminder</span>
              </label>
              <input
                id="app-interview-date"
                type="datetime-local"
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="app-notes"
              className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <StickyNote className="h-3.5 w-3.5 text-slate-400" />
                <span>Interview Notes & Prep</span>
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                {notes.length}/3000
              </span>
            </label>
            <textarea
              id="app-notes"
              rows={3}
              maxLength={3000}
              placeholder="Recruiter contact, round details, coding focus, or follow-up reminders..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {submitting
                  ? "Saving..."
                  : isEditing
                    ? "Save Changes"
                    : "Add Application"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ApplicationModal({
  isOpen,
  onClose,
  onSubmit,
  application = null,
  initialStatus = "Applied",
}) {
  const resumes = useSelector((state) => state.resumes?.list || []);
  const submitting = useSelector((state) => state.applications?.submitting);

  if (!isOpen) return null;

  const formKey = `${application?._id || "new"}|${initialStatus}|${application?.updatedAt || ""}`;

  return (
    <ApplicationModalForm
      key={formKey}
      application={application}
      initialStatus={initialStatus}
      resumes={resumes}
      submitting={Boolean(submitting)}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

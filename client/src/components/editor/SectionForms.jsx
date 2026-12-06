import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2 } from "lucide-react";
import {
  updatePersonalInfo,
  updateSummary,
  addExperience,
  updateExperience,
  removeExperience,
  addProject,
  updateProject,
  removeProject,
  addEducation,
  updateEducation,
  removeEducation,
  updateSkillGroup,
  addCertification,
  updateCertification,
  removeCertification,
  updateAchievementsList,
  addLanguage,
  updateLanguage,
  removeLanguage,
  addCustomSection,
  updateCustomSection,
  removeCustomSection,
} from "../../features/editor/editorSlice";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50 dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800";

const labelClass =
  "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400";

const cardClass =
  "rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900";

export function PersonalInfoForm() {
  const dispatch = useDispatch();
  const info = useSelector((state) => state.editor.currentResume.personalInfo);

  const onChange = (field) => (e) => {
    dispatch(updatePersonalInfo({ [field]: e.target.value }));
  };

  return (
    <div className={cardClass}>
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
        Personal Information
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Full Name</label>
          <input
            type="text"
            value={info.fullName}
            onChange={onChange("fullName")}
            placeholder="Akash Bhunia"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Headline / Role</label>
          <input
            type="text"
            value={info.headline}
            onChange={onChange("headline")}
            placeholder="Full Stack MERN Developer"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input
            type="email"
            value={info.email}
            onChange={onChange("email")}
            placeholder="akash@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input
            type="text"
            value={info.phone}
            onChange={onChange("phone")}
            placeholder="+91 98765 43210"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input
            type="text"
            value={info.location}
            onChange={onChange("location")}
            placeholder="Kolkata, West Bengal, India"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>LinkedIn URL</label>
          <input
            type="text"
            value={info.linkedin}
            onChange={onChange("linkedin")}
            placeholder="https://linkedin.com/in/your-profile"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>GitHub URL</label>
          <input
            type="text"
            value={info.github}
            onChange={onChange("github")}
            placeholder="https://github.com/your-username"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Portfolio / Website</label>
          <input
            type="text"
            value={info.website}
            onChange={onChange("website")}
            placeholder="https://yourportfolio.dev"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}

export function SummaryForm() {
  const dispatch = useDispatch();
  const summary = useSelector((state) => state.editor.currentResume.summary);

  return (
    <div className={cardClass}>
      <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
        Professional Summary
      </h2>
      <textarea
        rows={4}
        value={summary}
        onChange={(e) => dispatch(updateSummary(e.target.value))}
        placeholder="Write a concise 2–4 line summary highlighting your core stack, projects, and engineering strengths..."
        className={inputClass}
      />
    </div>
  );
}

export function ExperienceForm() {
  const dispatch = useDispatch();
  const items = useSelector(
    (state) => state.editor.currentResume.workExperience,
  );

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Work Experience
        </h2>
        <button
          type="button"
          onClick={() => dispatch(addExperience())}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Role
        </button>
      </div>

      <div className="space-y-4">
        {items.map((exp, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Experience #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => dispatch(removeExperience(idx))}
                className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Role / Title</label>
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) =>
                    dispatch(
                      updateExperience({
                        index: idx,
                        field: "role",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="Software Developer Intern"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Company</label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) =>
                    dispatch(
                      updateExperience({
                        index: idx,
                        field: "company",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="Company Name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Duration</label>
                <input
                  type="text"
                  value={`${exp.startDate || ""} - ${exp.endDate || ""}`}
                  onChange={(e) => {
                    const parts = e.target.value.split("-");
                    dispatch(
                      updateExperience({
                        index: idx,
                        field: "startDate",
                        value: (parts[0] || "").trim(),
                      }),
                    );
                    dispatch(
                      updateExperience({
                        index: idx,
                        field: "endDate",
                        value: (parts[1] || "").trim(),
                      }),
                    );
                  }}
                  placeholder="Jan 2026 - Present"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Location</label>
                <input
                  type="text"
                  value={exp.location}
                  onChange={(e) =>
                    dispatch(
                      updateExperience({
                        index: idx,
                        field: "location",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="Remote / Kolkata"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Bullet Points (one per line)</label>
              <textarea
                rows={3}
                value={(exp.bullets || []).join("\n")}
                onChange={(e) =>
                  dispatch(
                    updateExperience({
                      index: idx,
                      field: "bullets",
                      value: e.target.value.split("\n"),
                    }),
                  )
                }
                placeholder="Built REST APIs using Node.js and Express..."
                className={inputClass}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectsForm() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.editor.currentResume.projects);

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Projects
        </h2>
        <button
          type="button"
          onClick={() => dispatch(addProject())}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Project
        </button>
      </div>

      <div className="space-y-4">
        {items.map((proj, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Project #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => dispatch(removeProject(idx))}
                className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Project Name</label>
                <input
                  type="text"
                  value={proj.name}
                  onChange={(e) =>
                    dispatch(
                      updateProject({
                        index: idx,
                        field: "name",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="SmartCV"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  Tech Stack (comma separated)
                </label>
                <input
                  type="text"
                  value={(proj.techStack || []).join(", ")}
                  onChange={(e) =>
                    dispatch(
                      updateProject({
                        index: idx,
                        field: "techStack",
                        value: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }),
                    )
                  }
                  placeholder="React, Node.js, MongoDB, Gemini"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Live Demo URL</label>
                <input
                  type="text"
                  value={proj.liveUrl}
                  onChange={(e) =>
                    dispatch(
                      updateProject({
                        index: idx,
                        field: "liveUrl",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>GitHub Repo URL</label>
                <input
                  type="text"
                  value={proj.repoUrl}
                  onChange={(e) =>
                    dispatch(
                      updateProject({
                        index: idx,
                        field: "repoUrl",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="https://github.com/..."
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Key Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={(proj.bullets || []).join("\n")}
                onChange={(e) =>
                  dispatch(
                    updateProject({
                      index: idx,
                      field: "bullets",
                      value: e.target.value.split("\n"),
                    }),
                  )
                }
                placeholder="Implemented JWT auth, live A4 resume templates, and ATS analysis..."
                className={inputClass}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EducationForm() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.editor.currentResume.education);

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Education
        </h2>
        <button
          type="button"
          onClick={() => dispatch(addEducation())}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Education
        </button>
      </div>

      <div className="space-y-4">
        {items.map((edu, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Education #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => dispatch(removeEducation(idx))}
                className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Institution</label>
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) =>
                    dispatch(
                      updateEducation({
                        index: idx,
                        field: "institution",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="University / Institute"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Degree & Branch</label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) =>
                    dispatch(
                      updateEducation({
                        index: idx,
                        field: "degree",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="B.Tech in Computer Science"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Years</label>
                <input
                  type="text"
                  value={`${edu.startDate || ""} - ${edu.endDate || ""}`}
                  onChange={(e) => {
                    const parts = e.target.value.split("-");
                    dispatch(
                      updateEducation({
                        index: idx,
                        field: "startDate",
                        value: (parts[0] || "").trim(),
                      }),
                    );
                    dispatch(
                      updateEducation({
                        index: idx,
                        field: "endDate",
                        value: (parts[1] || "").trim(),
                      }),
                    );
                  }}
                  placeholder="2022 - 2026"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>CGPA / Percentage</label>
                <input
                  type="text"
                  value={edu.score}
                  onChange={(e) =>
                    dispatch(
                      updateEducation({
                        index: idx,
                        field: "score",
                        value: e.target.value,
                      }),
                    )
                  }
                  placeholder="CGPA: 8.5 / 10"
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkillsForm() {
  const dispatch = useDispatch();
  const skills = useSelector((state) => state.editor.currentResume.skills);

  const handleGroupChange = (group) => (e) => {
    const items = e.target.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    dispatch(updateSkillGroup({ group, items }));
  };

  return (
    <div className={cardClass}>
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
        Technical Skills
      </h2>
      <div className="space-y-3">
        <div>
          <label className={labelClass}>
            Languages & Frameworks (comma separated)
          </label>
          <input
            type="text"
            defaultValue={(skills.technical || []).join(", ")}
            onBlur={handleGroupChange("technical")}
            placeholder="JavaScript, Java, React, Node.js, Express, MongoDB, SQL"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            Tools & Platforms (comma separated)
          </label>
          <input
            type="text"
            defaultValue={(skills.tools || []).join(", ")}
            onBlur={handleGroupChange("tools")}
            placeholder="Git, Docker, Postman, Tailwind CSS, Linux"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}

export function CertificationsForm() {
  const dispatch = useDispatch();
  const items = useSelector(
    (state) => state.editor.currentResume.certifications,
  );

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Certifications
        </h2>
        <button
          type="button"
          onClick={() => dispatch(addCertification())}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Certificate
        </button>
      </div>
      <div className="space-y-3">
        {items.map((cert, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 p-3 sm:grid-cols-3 dark:border-slate-800"
          >
            <input
              type="text"
              value={cert.title}
              onChange={(e) =>
                dispatch(
                  updateCertification({
                    index: idx,
                    field: "title",
                    value: e.target.value,
                  }),
                )
              }
              placeholder="Certificate Title"
              className={inputClass}
            />
            <input
              type="text"
              value={cert.issuer}
              onChange={(e) =>
                dispatch(
                  updateCertification({
                    index: idx,
                    field: "issuer",
                    value: e.target.value,
                  }),
                )
              }
              placeholder="Issuer"
              className={inputClass}
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={cert.date}
                onChange={(e) =>
                  dispatch(
                    updateCertification({
                      index: idx,
                      field: "date",
                      value: e.target.value,
                    }),
                  )
                }
                placeholder="2026"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => dispatch(removeCertification(idx))}
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AchievementsForm() {
  const dispatch = useDispatch();
  const achievements = useSelector(
    (state) => state.editor.currentResume.achievements,
  );

  return (
    <div className={cardClass}>
      <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
        Achievements
      </h2>
      <textarea
        rows={3}
        value={(achievements || []).join("\n")}
        onChange={(e) =>
          dispatch(
            updateAchievementsList(
              e.target.value
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean),
            ),
          )
        }
        placeholder="One achievement per line (e.g., Hackathon finalist, coding contest rank)..."
        className={inputClass}
      />
    </div>
  );
}

export function LanguagesForm() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.editor.currentResume.languages);

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Languages
        </h2>
        <button
          type="button"
          onClick={() => dispatch(addLanguage())}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Language
        </button>
      </div>
      <div className="space-y-3">
        {items.map((lang, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <input
              type="text"
              value={lang.language}
              onChange={(e) =>
                dispatch(
                  updateLanguage({
                    index: idx,
                    field: "language",
                    value: e.target.value,
                  }),
                )
              }
              placeholder="English"
              className={inputClass}
            />
            <input
              type="text"
              value={lang.proficiency}
              onChange={(e) =>
                dispatch(
                  updateLanguage({
                    index: idx,
                    field: "proficiency",
                    value: e.target.value,
                  }),
                )
              }
              placeholder="Fluent / Professional"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => dispatch(removeLanguage(idx))}
              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CustomSectionsForm() {
  const dispatch = useDispatch();
  const sections = useSelector(
    (state) => state.editor.currentResume.customSections,
  );

  return (
    <div className={cardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Custom Sections
        </h2>
        <button
          type="button"
          onClick={() => dispatch(addCustomSection())}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Custom Section
        </button>
      </div>
      <div className="space-y-4">
        {sections.map((sec, idx) => (
          <div
            key={sec.id || idx}
            className="space-y-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={sec.title}
                onChange={(e) =>
                  dispatch(
                    updateCustomSection({
                      index: idx,
                      field: "title",
                      value: e.target.value,
                    }),
                  )
                }
                placeholder="Section Title (e.g., Publications, Open Source)"
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => dispatch(removeCustomSection(idx))}
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={2}
              value={(sec.items || []).join("\n")}
              onChange={(e) =>
                dispatch(
                  updateCustomSection({
                    index: idx,
                    field: "items",
                    value: e.target.value.split("\n"),
                  }),
                )
              }
              placeholder="One item per line..."
              className={inputClass}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

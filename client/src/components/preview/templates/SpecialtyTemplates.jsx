import {
  SECTION_TITLES,
  buildContactItems,
  getCleanBullets,
} from "./sharedHelpers";

const SIDEBAR_SECTION_KEYS = new Set(["skills", "certifications", "languages"]);

const TEMPLATE_STYLES = {
  Creative: {
    wrapper: "min-h-[297mm] bg-white font-sans text-slate-800 print:min-h-0",
    header:
      "relative mb-5 overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-800 px-8 py-8 text-white print:mb-3 print:px-4 print:py-4",
    name: "text-[29px] font-extrabold leading-tight tracking-tight text-white",
    headline: "mt-2 text-[12px] font-semibold tracking-wide text-violet-100",
    contact: "mt-3 text-[10px] leading-relaxed text-white/80",
    content: "px-8 pb-8 print:px-3 print:pb-3",
    heading:
      "mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-violet-800 before:h-1 before:w-6 before:rounded-full before:bg-violet-500",
    accent: "text-violet-700",
    section: "mb-4.5 print:mb-2.5",
  },

  Developer: {
    wrapper: "min-h-[297mm] bg-white font-sans text-slate-800 print:min-h-0",
    header:
      "relative mb-5 border-b-[5px] border-emerald-500 bg-slate-950 px-8 py-7 text-white print:mb-3 print:px-4 print:py-4",
    name: "text-[28px] font-bold leading-tight tracking-tight text-white",
    headline:
      "mt-2 font-mono text-[11px] font-medium tracking-wide text-emerald-400",
    contact: "mt-3 text-[10px] leading-relaxed text-slate-300",
    content: "px-8 pb-8 print:px-3 print:pb-3",
    heading:
      "mb-2 border-b border-slate-200 pb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800",
    accent: "text-emerald-700",
    section: "mb-4.5 print:mb-2.5",
  },

  Elegant: {
    wrapper:
      "min-h-[297mm] bg-white px-10 py-9 font-serif text-stone-800 print:min-h-0 print:px-3 print:py-3",
    header:
      "mb-6 border-b border-stone-300 pb-5 text-center print:mb-3 print:pb-2",
    name: "text-[29px] font-semibold leading-tight tracking-[0.035em] text-stone-950",
    headline: "mt-2 text-[11px] italic tracking-[0.08em] text-amber-900",
    contact: "mt-3 text-[10px] leading-relaxed text-stone-500",
    content: "",
    heading:
      "mb-2 border-b border-amber-900/25 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-950",
    accent: "text-amber-900",
    section: "mb-4.5 print:mb-2.5",
  },
};

function renderSectionBlock({
  key,
  headingClass,
  sectionClass,
  accentClass,
  summary,
  workExperience,
  projects,
  education,
  skills,
  certifications,
  achievements,
  languages,
  customSections,
  compact = false,
}) {
  if (key === "personalInfo") return null;

  const techSkills = Array.isArray(skills?.technical) ? skills.technical : [];

  const toolSkills = Array.isArray(skills?.tools) ? skills.tools : [];

  const textSize = compact ? "text-[9.8px]" : "text-[10.8px]";
  const titleSize = compact ? "text-[10.8px]" : "text-[12px]";

  if (key === "summary" && summary.trim()) {
    return (
      <section key={key} className={`${sectionClass} break-inside-avoid`}>
        <h2 className={headingClass}>{SECTION_TITLES.summary}</h2>

        <p className={`${textSize} leading-[1.65] text-slate-700`}>{summary}</p>
      </section>
    );
  }

  if (key === "experience" && workExperience.length > 0) {
    return (
      <section key={key} className={sectionClass}>
        <h2 className={headingClass}>{SECTION_TITLES.experience}</h2>

        <div className="space-y-3 print:space-y-1.5">
          {workExperience.map((exp, idx) => {
            const bullets = getCleanBullets(exp.bullets);

            return (
              <div key={idx} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className={`${titleSize} font-bold text-slate-900`}>
                    {exp.role || "Role"}
                    {exp.company ? ` — ${exp.company}` : ""}
                  </h3>

                  <span className="shrink-0 text-[9.5px] font-medium text-slate-500">
                    {[exp.startDate, exp.endDate].filter(Boolean).join(" - ")}
                  </span>
                </div>

                {exp.location && (
                  <p className="mt-0.5 text-[9.5px] italic text-slate-500">
                    {exp.location}
                  </p>
                )}

                {bullets.length > 0 && (
                  <ul
                    className={`mt-1 list-disc space-y-0.5 pl-4 ${textSize} leading-[1.55] text-slate-700`}
                  >
                    {bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex} className="pl-0.5">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (key === "projects" && projects.length > 0) {
    return (
      <section key={key} className={sectionClass}>
        <h2 className={headingClass}>{SECTION_TITLES.projects}</h2>

        <div className="space-y-3 print:space-y-1.5">
          {projects.map((proj, idx) => {
            const bullets = getCleanBullets(proj.bullets);

            return (
              <div key={idx} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className={`${titleSize} font-bold text-slate-900`}>
                    {proj.name || "Project"}
                  </h3>

                  {Array.isArray(proj.techStack) &&
                    proj.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {proj.techStack.map((technology, techIndex) => (
                          <span
                            key={techIndex}
                            className={`rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-semibold ${accentClass}`}
                          >
                            {technology}
                          </span>
                        ))}
                      </div>
                    )}
                </div>

                {bullets.length > 0 && (
                  <ul
                    className={`mt-1 list-disc space-y-0.5 pl-4 ${textSize} leading-[1.55] text-slate-700`}
                  >
                    {bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex} className="pl-0.5">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (key === "education" && education.length > 0) {
    return (
      <section key={key} className={sectionClass}>
        <h2 className={headingClass}>{SECTION_TITLES.education}</h2>

        <div className="space-y-2.5 print:space-y-1">
          {education.map((edu, idx) => (
            <div key={idx} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <h3 className={`${titleSize} font-bold text-slate-900`}>
                  {edu.degree || "Degree"}
                </h3>

                <span className="shrink-0 text-[9.5px] text-slate-500">
                  {[edu.startDate, edu.endDate].filter(Boolean).join(" - ")}
                </span>
              </div>

              <p
                className={`${textSize} mt-0.5 leading-relaxed text-slate-700`}
              >
                {edu.institution}
                {edu.score ? ` — ${edu.score}` : ""}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (key === "skills" && (techSkills.length > 0 || toolSkills.length > 0)) {
    return (
      <section key={key} className={`${sectionClass} break-inside-avoid`}>
        <h2 className={headingClass}>{SECTION_TITLES.skills}</h2>

        <div className="space-y-1.5">
          {techSkills.length > 0 && (
            <p className={`${textSize} leading-relaxed text-slate-700`}>
              <span className="font-bold text-slate-900">Technical: </span>
              {techSkills.join(", ")}
            </p>
          )}

          {toolSkills.length > 0 && (
            <p className={`${textSize} leading-relaxed text-slate-700`}>
              <span className="font-bold text-slate-900">Tools: </span>
              {toolSkills.join(", ")}
            </p>
          )}
        </div>
      </section>
    );
  }

  if (
    key === "certifications" &&
    certifications.filter((certification) => certification.title).length > 0
  ) {
    return (
      <section key={key} className={`${sectionClass} break-inside-avoid`}>
        <h2 className={headingClass}>{SECTION_TITLES.certifications}</h2>

        <ul
          className={`list-disc space-y-1 pl-4 ${textSize} leading-relaxed text-slate-700`}
        >
          {certifications
            .filter((certification) => certification.title)
            .map((certification, idx) => (
              <li key={idx} className="pl-0.5">
                <span className="font-semibold text-slate-900">
                  {certification.title}
                </span>

                {certification.issuer ? ` — ${certification.issuer}` : ""}
              </li>
            ))}
        </ul>
      </section>
    );
  }

  if (key === "achievements" && achievements.filter(Boolean).length > 0) {
    return (
      <section key={key} className={`${sectionClass} break-inside-avoid`}>
        <h2 className={headingClass}>{SECTION_TITLES.achievements}</h2>

        <ul
          className={`list-disc space-y-1 pl-4 ${textSize} leading-relaxed text-slate-700`}
        >
          {achievements.filter(Boolean).map((item, idx) => (
            <li key={idx} className="pl-0.5">
              {item}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (
    key === "languages" &&
    languages.filter((language) => language.language).length > 0
  ) {
    return (
      <section key={key} className={`${sectionClass} break-inside-avoid`}>
        <h2 className={headingClass}>{SECTION_TITLES.languages}</h2>

        <p className={`${textSize} leading-relaxed text-slate-700`}>
          {languages
            .filter((language) => language.language)
            .map((language) =>
              language.proficiency
                ? `${language.language} (${language.proficiency})`
                : language.language,
            )
            .join(" • ")}
        </p>
      </section>
    );
  }

  if (key === "customSections" && customSections.length > 0) {
    return customSections
      .filter(
        (section) =>
          section.title ||
          (section.items && section.items.filter(Boolean).length > 0),
      )
      .map((section, idx) => (
        <section
          key={`${key}-${idx}`}
          className={`${sectionClass} break-inside-avoid`}
        >
          <h2 className={headingClass}>{section.title || "Custom Section"}</h2>

          {Array.isArray(section.items) &&
            section.items.filter(Boolean).length > 0 && (
              <ul
                className={`list-disc space-y-1 pl-4 ${textSize} leading-relaxed text-slate-700`}
              >
                {section.items.filter(Boolean).map((item, itemIndex) => (
                  <li key={itemIndex} className="pl-0.5">
                    {item}
                  </li>
                ))}
              </ul>
            )}
        </section>
      ));
  }

  return null;
}

export default function SpecialtyTemplates({ resume, templateName }) {
  const {
    personalInfo = {},
    summary = "",
    workExperience = [],
    projects = [],
    education = [],
    skills = {},
    certifications = [],
    achievements = [],
    languages = [],
    customSections = [],
    sectionOrder = [],
  } = resume;

  const contacts = buildContactItems(personalInfo);
  const techSkills = Array.isArray(skills.technical) ? skills.technical : [];
  const toolSkills = Array.isArray(skills.tools) ? skills.tools : [];

  const sharedData = {
    summary,
    workExperience,
    projects,
    education,
    skills,
    certifications,
    achievements,
    languages,
    customSections,
  };

  if (templateName === "Two Column") {
    const mainSections = sectionOrder.filter(
      (key) => key !== "personalInfo" && !SIDEBAR_SECTION_KEYS.has(key),
    );

    const sidebarHeading =
      "mb-2 border-b border-slate-700 pb-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-indigo-300";

    const mainHeading =
      "mb-2 border-b border-slate-200 pb-1.5 text-[11px] font-extrabold uppercase tracking-[0.13em] text-slate-900";

    return (
      <div className="grid min-h-[297mm] grid-cols-12 bg-white font-sans text-slate-800 print:block print:min-h-0">
        <aside className="col-span-4 space-y-5 bg-slate-950 px-6 py-7 text-slate-100 print:mb-3 print:space-y-2 print:px-3 print:py-3">
          <div className="border-b border-slate-700 pb-4 print:pb-2">
            <div className="mb-3 h-1 w-10 rounded-full bg-indigo-500" />

            <h1 className="break-words text-[21px] font-extrabold leading-tight tracking-tight text-white">
              {personalInfo.fullName || "Your Name"}
            </h1>

            {personalInfo.headline && (
              <p className="mt-2 text-[10.5px] font-semibold leading-relaxed text-indigo-300">
                {personalInfo.headline}
              </p>
            )}
          </div>

          {contacts.length > 0 && (
            <div>
              <h2 className={sidebarHeading}>Contact</h2>

              <div className="space-y-2 text-[9.5px] leading-relaxed text-slate-300 print:space-y-1">
                {contacts.map((contact, idx) => (
                  <p key={idx} className="break-words">
                    {contact}
                  </p>
                ))}
              </div>
            </div>
          )}

          {(techSkills.length > 0 || toolSkills.length > 0) && (
            <div>
              <h2 className={sidebarHeading}>{SECTION_TITLES.skills}</h2>

              {techSkills.length > 0 && (
                <p className="text-[9.8px] leading-[1.65] text-slate-200">
                  {techSkills.join(" • ")}
                </p>
              )}

              {toolSkills.length > 0 && (
                <p className="mt-2 text-[9.5px] leading-[1.6] text-slate-400">
                  {toolSkills.join(" • ")}
                </p>
              )}
            </div>
          )}

          {certifications.filter((certification) => certification.title)
            .length > 0 && (
            <div>
              <h2 className={sidebarHeading}>
                {SECTION_TITLES.certifications}
              </h2>

              <div className="space-y-2 print:space-y-1">
                {certifications
                  .filter((certification) => certification.title)
                  .map((certification, idx) => (
                    <div key={idx}>
                      <p className="text-[9.8px] font-semibold leading-relaxed text-slate-100">
                        {certification.title}
                      </p>

                      {certification.issuer && (
                        <p className="mt-0.5 text-[9px] text-slate-400">
                          {certification.issuer}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {languages.filter((language) => language.language).length > 0 && (
            <div>
              <h2 className={sidebarHeading}>{SECTION_TITLES.languages}</h2>

              <div className="space-y-1.5 text-[9.8px] text-slate-200">
                {languages
                  .filter((language) => language.language)
                  .map((language, idx) => (
                    <p key={idx}>
                      {language.language}
                      {language.proficiency ? ` — ${language.proficiency}` : ""}
                    </p>
                  ))}
              </div>
            </div>
          )}
        </aside>

        <main className="col-span-8 px-7 py-8 print:px-3 print:py-3">
          {mainSections.map((key) =>
            renderSectionBlock({
              key,
              headingClass: mainHeading,
              sectionClass: "mb-4 print:mb-2",
              accentClass: "text-indigo-700",
              ...sharedData,
            }),
          )}
        </main>
      </div>
    );
  }

  const selectedTemplate =
    TEMPLATE_STYLES[templateName] || TEMPLATE_STYLES.Elegant;

  return (
    <div className={selectedTemplate.wrapper}>
      <header className={selectedTemplate.header}>
        {templateName === "Creative" && (
          <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border-[18px] border-white/10 print:hidden" />
        )}

        {templateName === "Developer" && (
          <div className="mb-3 flex items-center gap-2 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Developer Profile
          </div>
        )}

        <h1 className={selectedTemplate.name}>
          {personalInfo.fullName || "Your Name"}
        </h1>

        {personalInfo.headline && (
          <p className={selectedTemplate.headline}>{personalInfo.headline}</p>
        )}

        {contacts.length > 0 && (
          <p className={selectedTemplate.contact}>{contacts.join("  •  ")}</p>
        )}
      </header>

      <div className={selectedTemplate.content}>
        {sectionOrder.map((key) =>
          renderSectionBlock({
            key,
            headingClass: selectedTemplate.heading,
            sectionClass: selectedTemplate.section,
            accentClass: selectedTemplate.accent,
            ...sharedData,
          }),
        )}
      </div>
    </div>
  );
}

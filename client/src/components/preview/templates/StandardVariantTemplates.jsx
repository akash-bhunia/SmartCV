import {
  SECTION_TITLES,
  buildContactItems,
  getCleanBullets,
} from "./sharedHelpers";

const VARIANT_STYLES = {
  "Classic ATS": {
    wrapper:
      "min-h-[297mm] bg-white px-10 py-9 font-sans text-slate-900 print:min-h-0 print:px-2 print:py-2",
    header: "mb-6 border-b-[3px] border-slate-800 pb-5 print:mb-3 print:pb-2",
    name: "text-[29px] font-extrabold leading-tight tracking-[-0.035em] text-slate-950",
    headline: "mt-1.5 text-[12px] font-semibold tracking-wide text-slate-700",
    contact:
      "mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] leading-relaxed text-slate-600",
    heading:
      "mb-2.5 border-b border-slate-300 pb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-900",
    accentText: "text-slate-800",
    itemTitle: "text-[12px] font-bold text-slate-900",
    body: "text-[10.8px] leading-[1.6] text-slate-700",
    section: "mb-4 print:mb-2.5",
    divider: "border-slate-200",
    meta: "text-[9.5px] font-medium text-slate-500",
    skillLabel: "font-bold text-slate-900",
    bullet: "marker:text-slate-500",
    contactDot: "text-slate-300",
  },

  "Modern Professional": {
    wrapper:
      "min-h-[297mm] bg-white px-10 py-9 font-sans text-slate-800 print:min-h-0 print:px-2 print:py-2",
    header:
      "relative mb-6 overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-blue-50/60 to-white px-6 py-5 print:mb-3 print:rounded-none print:bg-white print:px-3 print:py-2",
    name: "text-[29px] font-extrabold leading-tight tracking-[-0.035em] text-slate-950",
    headline: "mt-1.5 text-[12px] font-bold tracking-wide text-indigo-700",
    contact:
      "mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] leading-relaxed text-slate-600",
    heading:
      "mb-2.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.13em] text-indigo-900 before:h-[17px] before:w-[4px] before:rounded-full before:bg-indigo-600",
    accentText: "text-indigo-700",
    itemTitle: "text-[12px] font-bold text-slate-900",
    body: "text-[10.8px] leading-[1.65] text-slate-700",
    section: "mb-4 print:mb-2.5",
    divider: "border-indigo-100",
    meta: "text-[9.5px] font-semibold text-slate-500",
    skillLabel: "font-bold text-indigo-900",
    bullet: "marker:text-indigo-500",
    contactDot: "text-indigo-300",
  },

  Minimal: {
    wrapper:
      "min-h-[297mm] bg-white px-11 py-10 font-sans text-slate-800 print:min-h-0 print:px-2 print:py-2",
    header: "mb-8 border-b border-slate-200 pb-6 print:mb-3 print:pb-2",
    name: "text-[31px] font-light leading-tight tracking-[-0.055em] text-neutral-950",
    headline: "mt-2 text-[11px] font-medium tracking-[0.12em] text-neutral-500",
    contact:
      "mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9.8px] leading-relaxed text-neutral-500",
    heading:
      "mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-neutral-500",
    accentText: "text-neutral-600",
    itemTitle: "text-[11.5px] font-semibold text-neutral-900",
    body: "text-[10.5px] leading-[1.75] text-neutral-600",
    section: "mb-5 print:mb-2.5",
    divider: "border-neutral-100",
    meta: "text-[9.5px] font-medium text-neutral-400",
    skillLabel: "font-semibold text-neutral-800",
    bullet: "marker:text-neutral-400",
    contactDot: "text-neutral-300",
  },

  Executive: {
    wrapper:
      "min-h-[297mm] bg-[#fffdf9] px-10 py-9 font-serif text-[#29231f] print:min-h-0 print:px-2 print:py-2",
    header:
      "mb-7 border-b-[3px] border-double border-[#713b42] pb-5 text-center print:mb-3 print:pb-2",
    name: "text-[30px] font-bold leading-tight tracking-[0.045em] text-[#302126]",
    headline:
      "mt-2 text-[11px] font-medium italic tracking-[0.12em] text-[#81545b]",
    contact:
      "mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9.8px] leading-relaxed text-[#786b67]",
    heading:
      "mb-2.5 border-b border-[#c9ada5] pb-1.5 text-[11px] font-bold uppercase tracking-[0.17em] text-[#713b42]",
    accentText: "text-[#81545b]",
    itemTitle: "text-[12px] font-bold text-[#302126]",
    body: "text-[10.8px] leading-[1.65] text-[#625652]",
    section: "mb-4.5 print:mb-2.5",
    divider: "border-[#eaded9]",
    meta: "text-[9.5px] font-medium text-[#927b73]",
    skillLabel: "font-bold text-[#713b42]",
    bullet: "marker:text-[#9a6c6c]",
    contactDot: "text-[#c4a8a0]",
  },
};

export default function StandardVariantTemplates({ resume, templateName }) {
  const styles =
    VARIANT_STYLES[templateName] || VARIANT_STYLES["Modern Professional"];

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

  const renderSection = (key) => {
    if (key === "personalInfo") return null;

    if (key === "summary" && summary.trim()) {
      return (
        <section key={key} className={`${styles.section} break-inside-avoid`}>
          <h2 className={styles.heading}>{SECTION_TITLES.summary}</h2>
          <p className={styles.body}>{summary}</p>
        </section>
      );
    }

    if (key === "experience" && workExperience.length > 0) {
      return (
        <section key={key} className={styles.section}>
          <h2 className={styles.heading}>{SECTION_TITLES.experience}</h2>

          <div className="space-y-3.5 print:space-y-1.5">
            {workExperience.map((exp, idx) => {
              const bullets = getCleanBullets(exp.bullets);

              return (
                <div key={idx} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className={styles.itemTitle}>
                      {exp.role || "Role"}
                      {exp.company ? ` — ${exp.company}` : ""}
                    </h3>

                    <span className={`shrink-0 ${styles.meta}`}>
                      {[exp.startDate, exp.endDate].filter(Boolean).join(" - ")}
                    </span>
                  </div>

                  {exp.location && (
                    <p className="mt-0.5 text-[10px] italic text-slate-500">
                      {exp.location}
                    </p>
                  )}

                  {bullets.length > 0 && (
                    <ul
                      className={`mt-1.5 list-disc space-y-0.5 pl-4 ${styles.body} ${styles.bullet}`}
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
        <section key={key} className={styles.section}>
          <h2 className={styles.heading}>{SECTION_TITLES.projects}</h2>

          <div className="space-y-3.5 print:space-y-1.5">
            {projects.map((proj, idx) => {
              const bullets = getCleanBullets(proj.bullets);

              return (
                <div key={idx} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 className={styles.itemTitle}>
                      {proj.name || "Project Title"}
                    </h3>

                    {Array.isArray(proj.techStack) &&
                      proj.techStack.length > 0 && (
                        <span
                          className={`text-[9.5px] font-semibold ${styles.accentText}`}
                        >
                          {proj.techStack.join(" • ")}
                        </span>
                      )}
                  </div>

                  {(proj.repoUrl || proj.liveUrl) && (
                    <p className="mt-1 break-all text-[9.5px] leading-relaxed text-slate-500">
                      {[proj.repoUrl, proj.liveUrl].filter(Boolean).join(" | ")}
                    </p>
                  )}

                  {bullets.length > 0 && (
                    <ul
                      className={`mt-1.5 list-disc space-y-0.5 pl-4 ${styles.body} ${styles.bullet}`}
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
        <section key={key} className={styles.section}>
          <h2 className={styles.heading}>{SECTION_TITLES.education}</h2>

          <div className="space-y-3 print:space-y-1">
            {education.map((edu, idx) => (
              <div key={idx} className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className={styles.itemTitle}>{edu.degree || "Degree"}</h3>

                  <span className={`shrink-0 ${styles.meta}`}>
                    {[edu.startDate, edu.endDate].filter(Boolean).join(" - ")}
                  </span>
                </div>

                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className={styles.body}>{edu.institution}</span>

                  {edu.score && (
                    <span
                      className={`shrink-0 text-[10px] font-semibold ${styles.accentText}`}
                    >
                      {edu.score}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "skills") {
      const tech = skills.technical || [];
      const tools = skills.tools || [];

      if (tech.length === 0 && tools.length === 0) {
        return null;
      }

      return (
        <section key={key} className={`${styles.section} break-inside-avoid`}>
          <h2 className={styles.heading}>{SECTION_TITLES.skills}</h2>

          <div className="space-y-2">
            {tech.length > 0 && (
              <p className={styles.body}>
                <span className={styles.skillLabel}>Core & Frameworks: </span>
                {tech.join(", ")}
              </p>
            )}

            {tools.length > 0 && (
              <p className={styles.body}>
                <span className={styles.skillLabel}>Tools & Platforms: </span>
                {tools.join(", ")}
              </p>
            )}
          </div>
        </section>
      );
    }

    if (key === "certifications" && certifications.length > 0) {
      const valid = certifications.filter(
        (certification) => certification.title || certification.issuer,
      );

      if (valid.length === 0) return null;

      return (
        <section key={key} className={`${styles.section} break-inside-avoid`}>
          <h2 className={styles.heading}>{SECTION_TITLES.certifications}</h2>

          <ul
            className={`list-disc space-y-1.5 pl-4 ${styles.body} ${styles.bullet}`}
          >
            {valid.map((certification, idx) => (
              <li key={idx} className="pl-0.5">
                <span className={styles.skillLabel}>{certification.title}</span>

                {certification.issuer ? ` — ${certification.issuer}` : ""}

                {certification.date ? ` (${certification.date})` : ""}
              </li>
            ))}
          </ul>
        </section>
      );
    }

    if (key === "achievements" && achievements.filter(Boolean).length > 0) {
      return (
        <section key={key} className={`${styles.section} break-inside-avoid`}>
          <h2 className={styles.heading}>{SECTION_TITLES.achievements}</h2>

          <ul
            className={`list-disc space-y-1.5 pl-4 ${styles.body} ${styles.bullet}`}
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

    if (key === "languages" && languages.length > 0) {
      const valid = languages.filter((language) => language.language);

      if (valid.length === 0) return null;

      return (
        <section key={key} className={`${styles.section} break-inside-avoid`}>
          <h2 className={styles.heading}>{SECTION_TITLES.languages}</h2>

          <p className={styles.body}>
            {valid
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
            className={`${styles.section} break-inside-avoid`}
          >
            <h2 className={styles.heading}>
              {section.title || "Custom Section"}
            </h2>

            {Array.isArray(section.items) &&
              section.items.filter(Boolean).length > 0 && (
                <ul
                  className={`list-disc space-y-1.5 pl-4 ${styles.body} ${styles.bullet}`}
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
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <h1 className={styles.name}>{personalInfo.fullName || "Your Name"}</h1>

        {personalInfo.headline && (
          <p className={styles.headline}>{personalInfo.headline}</p>
        )}

        {contacts.length > 0 && (
          <div className={styles.contact}>
            {contacts.map((contact, index) => (
              <span
                key={`${contact}-${index}`}
                className="inline-flex items-center gap-2"
              >
                {index > 0 && <span className={styles.contactDot}>•</span>}
                <span>{contact}</span>
              </span>
            ))}
          </div>
        )}
      </header>

      <div>{sectionOrder.map((key) => renderSection(key))}</div>
    </div>
  );
}

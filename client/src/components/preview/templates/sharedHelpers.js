export const TEMPLATE_LIST = [
  "Classic ATS",
  "Modern Professional",
  "Minimal",
  "Executive",
  "Creative",
  "Developer",
  "Two Column",
  "Elegant",
];

export const SECTION_TITLES = {
  summary: "Summary",
  experience: "Work Experience",
  projects: "Projects",
  education: "Education",
  skills: "Technical Skills",
  certifications: "Certifications",
  achievements: "Achievements",
  languages: "Languages",
  customSections: "Additional Sections",
};

export function buildContactItems(personalInfo = {}) {
  return [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.website,
  ]
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export function getCleanBullets(bullets) {
  if (!Array.isArray(bullets)) return [];
  return bullets
    .map((b) => (typeof b === "string" ? b.trim() : ""))
    .filter(Boolean);
}

import StandardVariantTemplates from "./templates/StandardVariantTemplates";
import SpecialtyTemplates from "./templates/SpecialtyTemplates";

const STANDARD_SET = new Set([
  "Classic ATS",
  "Modern Professional",
  "Minimal",
  "Executive",
]);

export default function ResumeDocument({ resume }) {
  if (!resume) return null;

  const templateName = resume.template || "Modern Professional";
  const useStandard = STANDARD_SET.has(templateName);

  return (
    <div id="resume-a4-preview" className="a4-sheet shadow-xl">
      <div className="a4-page-break-guide">
        <span className="a4-page-break-label">Page 1 boundary (A4)</span>
      </div>

      {useStandard ? (
        <StandardVariantTemplates resume={resume} templateName={templateName} />
      ) : (
        <SpecialtyTemplates resume={resume} templateName={templateName} />
      )}
    </div>
  );
}

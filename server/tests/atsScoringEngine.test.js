import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runDeterministicAtsSimulation } from "../src/services/atsScoringEngine.js";

describe("runDeterministicAtsSimulation", () => {
  it("keeps jdMatchScore null when jobDescription is omitted or short and does not penalize overall score", () => {
    const withoutJd = runDeterministicAtsSimulation({
      resumeSnapshot: {
        personalInfo: {
          fullName: "Akash Bhunia",
          email: "akash@example.com",
          phone: "+91 9876543210",
          github: "https://github.com/akash-bhunia",
        },
        summary:
          "Computer Science graduate building full-stack web applications using React, Node.js, Express, and MongoDB.",
        projects: [
          {
            name: "SmartCV Builder",
            techStack: ["React", "Node.js", "Express", "MongoDB"],
            bullets: [
              "Built RESTful APIs and JWT authentication workflows using Node.js and Express.",
              "Implemented responsive UI components in React and tested endpoints with Postman.",
            ],
          },
        ],
        education: [
          {
            institution: "Guru Nanak Institute of Technology",
            degree: "B.Tech",
            field: "Computer Science and Engineering",
            endDate: "2026",
            score: "7.20 CGPA",
          },
        ],
        skills: {
          technical: ["JavaScript", "React", "Node.js", "Express", "MongoDB"],
          tools: ["Git", "GitHub", "Postman"],
          soft: ["Teamwork", "Communication"],
        },
      },
      targetRole: "MERN Stack Developer",
      jobDescription: "",
    });

    assert.equal(withoutJd.hasJobDescription, false);
    assert.equal(withoutJd.jdMatchScore, null);
    assert.ok(withoutJd.overallAtsScore >= 75);
  });

  it("evaluates JD keyword match, unverified skills, and missing keywords deterministically", () => {
    const result = runDeterministicAtsSimulation({
      resumeSnapshot: {
        personalInfo: {
          fullName: "Akash Bhunia",
          email: "akash@example.com",
          phone: "9876543210",
        },
        projects: [
          {
            name: "Portfolio App",
            techStack: ["React", "Node.js"],
            bullets: ["Developed a full-stack web app with React and Node.js."],
          },
        ],
        education: [
          {
            institution: "MAKAUT",
            degree: "B.Tech",
            field: "CSE",
            score: "88%",
          },
        ],
        skills: {
          technical: ["JavaScript", "React", "Node.js"],
          tools: ["Git"],
          soft: ["Problem Solving"],
        },
      },
      resumeText: "Docker mentioned in unverified header note",
      targetRole: "Full Stack Developer",
      jobDescription:
        "Looking for a Full Stack Developer with React, Node.js, Docker, and PostgreSQL experience.",
    });

    assert.equal(result.hasJobDescription, true);
    assert.equal(typeof result.jdMatchScore, "number");
    assert.ok(result.jdMatchScore >= 0 && result.jdMatchScore <= 100);

    const matchedNames = result.skillsAnalysis.matchedJdKeywords.map(
      (k) => k.keyword,
    );
    const missingNames = result.skillsAnalysis.missingKeywords.map(
      (k) => k.keyword,
    );

    assert.ok(matchedNames.includes("React"));
    assert.ok(matchedNames.includes("Node.js"));
    assert.ok(missingNames.includes("PostgreSQL"));
  });

  it("flags missing critical contact and experience/project evidence", () => {
    const sparse = runDeterministicAtsSimulation({
      resumeSnapshot: {
        personalInfo: {
          fullName: "",
          email: "",
        },
      },
      targetRole: "Backend Developer",
    });

    assert.equal(sparse.overallAtsScore, 0);
    const codes = sparse.diagnostics.critical.map((d) => d.code);
    assert.ok(codes.includes("MISSING_FULL_NAME"));
    assert.ok(codes.includes("MISSING_EMAIL"));
    assert.ok(codes.includes("MISSING_EXPERIENCE_AND_PROJECTS"));
  });
});

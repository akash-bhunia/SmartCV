import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runDeterministicAtsSimulation } from "../src/services/atsScoringEngine.js";
import { runGroundedSemanticAnalysis } from "../src/services/atsSemanticService.js";

describe("runGroundedSemanticAnalysis", () => {
  it("returns grounded fallback recommendations without fabricated metrics when Gemini key is absent", async () => {
    const resumeSnapshot = {
      personalInfo: {
        fullName: "Akash Bhunia",
        email: "akash@example.com",
      },
      projects: [
        {
          name: "Task Tracker",
          techStack: ["React", "Node.js", "MongoDB"],
          bullets: [
            "Built CRUD REST APIs using Node.js and MongoDB for task management.",
          ],
        },
      ],
      skills: {
        technical: ["JavaScript", "React", "Node.js", "MongoDB"],
        tools: ["Git"],
        soft: [],
      },
    };

    const deterministicResult = runDeterministicAtsSimulation({
      resumeSnapshot,
      targetRole: "MERN Stack Developer",
      jobDescription:
        "Looking for a MERN Stack Developer familiar with React, Node.js, MongoDB, and Kubernetes.",
    });

    const semantic = await runGroundedSemanticAnalysis({
      resumeSnapshot,
      resumeText: "",
      targetRole: "MERN Stack Developer",
      jobDescription:
        "Looking for a MERN Stack Developer familiar with React, Node.js, MongoDB, and Kubernetes.",
      deterministicResult,
    });

    assert.equal(typeof semantic.summary, "string");
    assert.ok(semantic.summary.length > 0);
    assert.ok(Array.isArray(semantic.recommendations));
    assert.ok(semantic.recommendations.length > 0);

    for (const rec of semantic.recommendations) {
      assert.equal(rec.status, "pending");
      assert.ok(Array.isArray(rec.evidenceRefs));
      assert.ok(
        typeof rec.groundedIn === "string" && rec.groundedIn.length > 0,
      );
      assert.doesNotMatch(rec.action, /\b\d+(?:\.\d+)?\s*%\b/);
    }
  });

  it("throws 400 when deterministicResult is missing", async () => {
    await assert.rejects(
      () => runGroundedSemanticAnalysis({ deterministicResult: null }),
      (err) => err?.statusCode === 400,
    );
  });
});

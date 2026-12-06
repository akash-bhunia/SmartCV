import { describe, it } from "node:test";
import assert from "node:assert/strict";
import atsRoutes from "../src/routes/atsRoutes.js";
import {
  simulateAts,
  listAtsSimulations,
  getAtsSimulationById,
  decideRecommendation,
  applyApprovedRecommendations,
} from "../src/controllers/atsController.js";

describe("ATS routes and controller auth/validation guards", () => {
  it("registers expected ATS endpoints on atsRoutes", () => {
    const routes = atsRoutes.stack
      .filter((layer) => layer.route)
      .map((layer) => ({
        path: layer.route.path,
        methods: Object.keys(layer.route.methods),
      }));

    assert.ok(
      routes.some((r) => r.path === "/simulate" && r.methods.includes("post")),
    );
    assert.ok(
      routes.some(
        (r) => r.path === "/simulations" && r.methods.includes("get"),
      ),
    );
    assert.ok(
      routes.some(
        (r) =>
          r.path === "/simulations/:simulationId" && r.methods.includes("get"),
      ),
    );
    assert.ok(
      routes.some(
        (r) =>
          r.path ===
            "/simulations/:simulationId/recommendations/:recommendationId" &&
          r.methods.includes("patch"),
      ),
    );
    assert.ok(
      routes.some(
        (r) =>
          r.path === "/simulations/:simulationId/apply" &&
          r.methods.includes("post"),
      ),
    );
  });

  it("rejects unauthenticated requests with 401 across ATS controllers", async () => {
    const req = { body: {}, params: {}, query: {} };
    const handlers = [
      () =>
        simulateAts(req, {}, (err) => {
          throw err;
        }),
      () =>
        listAtsSimulations(req, {}, (err) => {
          throw err;
        }),
      () =>
        getAtsSimulationById(req, {}, (err) => {
          throw err;
        }),
      () =>
        decideRecommendation(req, {}, (err) => {
          throw err;
        }),
      () =>
        applyApprovedRecommendations(req, {}, (err) => {
          throw err;
        }),
    ];

    for (const run of handlers) {
      await assert.rejects(run, (err) => err?.statusCode === 401);
    }
  });

  it("rejects invalid simulation payload with 400 when authenticated", async () => {
    const req = {
      user: { _id: "507f1f77bcf86cd799439011" },
      body: {},
      params: {},
      query: {},
    };

    await assert.rejects(
      () =>
        simulateAts(req, {}, (err) => {
          throw err;
        }),
      (err) => err?.statusCode === 400,
    );
  });
});

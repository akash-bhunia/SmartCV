import InterviewSession from "../models/InterviewSession.js";
import Resume from "../models/Resume.js";
import { AppError } from "../utils/AppError.js";
import {
  assertValidObjectId,
  validateCreateInterviewPayload,
  validateSubmitAnswerPayload,
} from "../validators/interviewValidator.js";
import {
  buildImmutableResumeSnapshot,
  generateInterviewQuestion,
  evaluateInterviewAnswer,
  buildSessionReport,
} from "../services/interviewService.js";

const requireAuthenticatedUserId = (req) => {
  const userId = req.user?._id;
  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }
  return userId;
};

const findOwnedSession = async (sessionId, userId) => {
  assertValidObjectId(sessionId, "interview session ID");
  const session = await InterviewSession.findOne({
    _id: sessionId,
    user: userId,
  });
  if (!session) {
    throw new AppError("Interview session not found.", 404);
  }
  return session;
};

export const createInterviewSession = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const clean = validateCreateInterviewPayload(req.body);

    let resumeId = null;
    let resumeSnapshot = null;

    if (clean.resumeId) {
      const resume = await Resume.findOne({
        _id: clean.resumeId,
        user: userId,
      }).lean();

      if (!resume) {
        throw new AppError("Selected resume not found.", 404);
      }

      resumeId = resume._id;
      resumeSnapshot = buildImmutableResumeSnapshot(resume);
    }

    const config = {
      targetRole: clean.targetRole,
      experienceLevel: clean.experienceLevel,
      interviewType: clean.interviewType,
      difficulty: clean.difficulty,
      questionCount: clean.questionCount,
    };

    const firstQuestion = await generateInterviewQuestion({
      config,
      resumeSnapshot,
      previousTurns: [],
      questionIndex: 0,
    });

    const session = await InterviewSession.create({
      user: userId,
      resumeId,
      resumeSnapshot,
      config,
      status: "in_progress",
      currentQuestionIndex: 0,
      turns: [
        {
          questionIndex: 0,
          question: firstQuestion.question,
          topic: firstQuestion.topic,
          isFollowUp: firstQuestion.isFollowUp,
          askedAt: new Date(),
          answer: "",
          answeredAt: null,
          timeSpentSeconds: 0,
          submissionId: "",
          evaluation: null,
        },
      ],
      report: null,
      completedAt: null,
    });

    res.status(201).json({
      success: true,
      data: {
        session,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const listInterviewSessions = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);

    const sessions = await InterviewSession.find({ user: userId })
      .select(
        "_id resumeId config status currentQuestionIndex turns.questionIndex turns.topic turns.isFollowUp turns.answer turns.evaluation.scores.totalScore report completedAt createdAt updatedAt",
      )
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(50)
      .lean();

    const formatted = sessions.map((s) => {
      const turns = Array.isArray(s.turns) ? s.turns : [];
      const answeredCount = turns.filter(
        (t) => Boolean(t.evaluation) || Boolean(t.answer && t.answer.trim()),
      ).length;

      return {
        _id: s._id,
        resumeId: s.resumeId || null,
        config: s.config,
        status: s.status,
        currentQuestionIndex: s.currentQuestionIndex ?? 0,
        questionCount: s.config?.questionCount ?? turns.length,
        generatedQuestionsCount: turns.length,
        answeredQuestionsCount: answeredCount,
        overallScore: s.report?.overallScore ?? null,
        averageScore: s.report?.averageScore ?? null,
        report: s.report || null,
        completedAt: s.completedAt || null,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        sessions: formatted,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getInterviewSessionById = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const session = await findOwnedSession(req.params.id, userId);

    res.status(200).json({
      success: true,
      data: {
        session,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const submitInterviewAnswer = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const clean = validateSubmitAnswerPayload(req.body);
    const session = await findOwnedSession(req.params.id, userId);

    // If the session is already completed/ended and this submissionId was already recorded,
    // return the persisted session idempotently without throwing a closed-session error.
    if (session.status !== "in_progress") {
      if (clean.submissionId) {
        const matchedCompleted = session.turns.find(
          (t) =>
            t.submissionId &&
            t.submissionId === clean.submissionId &&
            Boolean(t.evaluation),
        );
        if (matchedCompleted) {
          return res.status(200).json({
            success: true,
            data: {
              session,
              idempotentReplay: true,
            },
          });
        }
      }

      throw new AppError(
        "This interview session has already ended and cannot accept new answers.",
        400,
      );
    }

    const activeIndex = session.currentQuestionIndex;
    const totalTargetQuestions = session.config.questionCount;

    // Check if this submissionId was already fully processed on an earlier turn
    // (where evaluation succeeded AND the session already advanced to the next question).
    if (clean.submissionId) {
      const matchedTurn = session.turns.find(
        (t) => t.submissionId && t.submissionId === clean.submissionId,
      );
      if (
        matchedTurn &&
        matchedTurn.evaluation &&
        matchedTurn.questionIndex < activeIndex
      ) {
        return res.status(200).json({
          success: true,
          data: {
            session,
            idempotentReplay: true,
          },
        });
      }
    }

    const currentTurn = session.turns[activeIndex];
    if (!currentTurn) {
      throw new AppError("Active interview question was not found.", 404);
    }

    if (currentTurn.evaluation) {
      if (
        currentTurn.submissionId &&
        clean.submissionId &&
        currentTurn.submissionId !== clean.submissionId
      ) {
        throw new AppError(
          "This question has already been evaluated with a different submission.",
          409,
        );
      }

      if (
        typeof currentTurn.answer === "string" &&
        currentTurn.answer !== clean.answer
      ) {
        throw new AppError(
          "Submitted answer does not match the previously evaluated answer for this question.",
          409,
        );
      }
    }

    // Step 1: Evaluate answer only if not already evaluated and persisted on currentTurn.
    // Persist immediately after evaluation succeeds so a subsequent next-question or report
    // generation failure never loses the saved evaluation or triggers a duplicate evaluation call.
    if (!currentTurn.evaluation) {
      const evaluation = await evaluateInterviewAnswer({
        config: session.config,
        resumeSnapshot: session.resumeSnapshot,
        turn: currentTurn,
        answer: clean.answer,
      });

      currentTurn.answer = clean.answer;
      currentTurn.answeredAt = new Date();
      currentTurn.timeSpentSeconds = clean.timeSpentSeconds;
      if (clean.submissionId) {
        currentTurn.submissionId = clean.submissionId;
      }
      currentTurn.evaluation = evaluation;

      await session.save();
    } else if (clean.submissionId && !currentTurn.submissionId) {
      currentTurn.submissionId = clean.submissionId;
      await session.save();
    }

    // Step 2: Advance to the next question or finalize the session report.
    // On a retry after partial failure (evaluation saved, progression failed), execution resumes here.
    const nextIndex = activeIndex + 1;

    if (nextIndex < totalTargetQuestions) {
      // Guard against duplicate question creation if next turn already exists
      if (!session.turns[nextIndex]) {
        const nextQuestion = await generateInterviewQuestion({
          config: session.config,
          resumeSnapshot: session.resumeSnapshot,
          previousTurns: session.turns,
          questionIndex: nextIndex,
        });

        session.turns.push({
          questionIndex: nextIndex,
          question: nextQuestion.question,
          topic: nextQuestion.topic,
          isFollowUp: nextQuestion.isFollowUp,
          askedAt: new Date(),
          answer: "",
          answeredAt: null,
          timeSpentSeconds: 0,
          submissionId: "",
          evaluation: null,
        });
      }

      session.currentQuestionIndex = nextIndex;
      await session.save();
    } else {
      if (!session.report) {
        session.report = await buildSessionReport({
          config: session.config,
          resumeSnapshot: session.resumeSnapshot,
          turns: session.turns,
        });
      }
      session.status = "completed";
      session.completedAt = session.completedAt || new Date();
      await session.save();
    }

    res.status(200).json({
      success: true,
      data: {
        session,
        idempotentReplay: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const completeInterviewSession = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    const session = await findOwnedSession(req.params.id, userId);

    if (session.status === "in_progress") {
      session.status = "ended_early";
      session.completedAt = new Date();
    }

    if (!session.report) {
      session.report = await buildSessionReport({
        config: session.config,
        resumeSnapshot: session.resumeSnapshot,
        turns: session.turns,
      });
    }

    await session.save();

    res.status(200).json({
      success: true,
      data: {
        session,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteInterviewSession = async (req, res, next) => {
  try {
    const userId = requireAuthenticatedUserId(req);
    assertValidObjectId(req.params.id, "interview session ID");

    const deleted = await InterviewSession.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!deleted) {
      throw new AppError("Interview session not found.", 404);
    }

    res.status(200).json({
      success: true,
      data: {
        deletedId: deleted._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

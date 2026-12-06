import mongoose from "mongoose";
import JobApplication, {
  APPLICATION_STATUSES,
} from "../models/JobApplication.js";
import Resume from "../models/Resume.js";
import { AppError } from "../utils/AppError.js";

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid application ID format", 400);
  }
};

const verifyResumeOwnershipIfPresent = async (userId, resumeId) => {
  if (!resumeId) return;
  const resumeExists = await Resume.exists({ _id: resumeId, user: userId });
  if (!resumeExists) {
    throw new AppError(
      "Linked resume not found or does not belong to your account",
      404,
    );
  }
};

const buildSortOption = (sortBy) => {
  switch (sortBy) {
    case "oldest":
      return { createdAt: 1 };
    case "applicationDateDesc":
      return { applicationDate: -1, createdAt: -1 };
    case "applicationDateAsc":
      return { applicationDate: 1, createdAt: 1 };
    case "interviewDate":
      return { interviewDate: 1, updatedAt: -1 };
    case "companyAsc":
      return { companyName: 1, jobTitle: 1 };
    case "newest":
    default:
      return { updatedAt: -1, createdAt: -1 };
  }
};

export const createApplicationForUser = async (userId, payload) => {
  await verifyResumeOwnershipIfPresent(userId, payload.resumeId);

  const application = await JobApplication.create({
    ...payload,
    user: userId,
  });

  return application.populate("resumeId", "title targetRole template");
};

export const listUserApplications = async (userId, filters = {}) => {
  const {
    search = "",
    status = "",
    resumeId = "",
    sortBy = "newest",
  } = filters;

  const query = { user: userId };

  if (status) {
    query.status = status;
  }

  if (resumeId) {
    query.resumeId = resumeId;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { companyName: regex },
      { jobTitle: regex },
      { location: regex },
      { notes: regex },
    ];
  }

  if (sortBy === "interviewDate") {
    const withDate = await JobApplication.find({
      ...query,
      interviewDate: { $ne: null },
    })
      .populate("resumeId", "title targetRole template")
      .sort({ interviewDate: 1, updatedAt: -1 });

    const withoutDate = await JobApplication.find({
      ...query,
      interviewDate: null,
    })
      .populate("resumeId", "title targetRole template")
      .sort({ updatedAt: -1, createdAt: -1 });

    return [...withDate, ...withoutDate];
  }

  const findQuery = JobApplication.find(query)
    .populate("resumeId", "title targetRole template")
    .sort(buildSortOption(sortBy));

  if (sortBy === "companyAsc") {
    findQuery.collation({ locale: "en", strength: 2 });
  }

  return findQuery;
};

export const getApplicationStatsForUser = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const now = new Date();

  const [statusAgg, totalCount, upcomingInterviews] = await Promise.all([
    JobApplication.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    JobApplication.countDocuments({ user: userId }),
    JobApplication.find({
      user: userId,
      interviewDate: { $ne: null, $gte: now },
      status: { $nin: ["Rejected", "Offered"] },
    })
      .populate("resumeId", "title targetRole")
      .sort({ interviewDate: 1 })
      .limit(6),
  ]);

  const byStatus = APPLICATION_STATUSES.reduce((acc, statusName) => {
    acc[statusName] = 0;
    return acc;
  }, {});

  for (const row of statusAgg) {
    if (row._id && Object.prototype.hasOwnProperty.call(byStatus, row._id)) {
      byStatus[row._id] = row.count;
    }
  }

  const activePipeline =
    byStatus.Applied + byStatus.Shortlisted + byStatus.Interview;

  return {
    total: totalCount,
    activePipeline,
    upcomingInterviewsCount: upcomingInterviews.length,
    byStatus,
    upcomingInterviews,
  };
};

export const updateApplicationByIdForUser = async (
  userId,
  applicationId,
  updates,
) => {
  ensureValidObjectId(applicationId);

  if (Object.prototype.hasOwnProperty.call(updates, "resumeId")) {
    await verifyResumeOwnershipIfPresent(userId, updates.resumeId);
  }

  const updated = await JobApplication.findOneAndUpdate(
    { _id: applicationId, user: userId },
    { $set: updates },
    { new: true, runValidators: true },
  ).populate("resumeId", "title targetRole template");

  if (!updated) {
    throw new AppError("Job application not found", 404);
  }

  return updated;
};

export const deleteApplicationByIdForUser = async (userId, applicationId) => {
  ensureValidObjectId(applicationId);

  const deleted = await JobApplication.findOneAndDelete({
    _id: applicationId,
    user: userId,
  });

  if (!deleted) {
    throw new AppError("Job application not found", 404);
  }

  return deleted;
};

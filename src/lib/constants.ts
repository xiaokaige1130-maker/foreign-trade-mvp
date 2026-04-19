import { FollowupStatus } from "@prisma/client";

export const customerLevelOptions = ["A", "B", "C"] as const;
export const followupStatusOptions = Object.values(FollowupStatus);
export const taskTypeOptions = ["FOLLOWUP", "QUOTATION", "CONTENT", "GENERAL"] as const;
export const taskStatusOptions = ["TODO", "DONE", "CANCELED"] as const;
export const contentStatusOptions = ["DRAFT", "READY", "SCHEDULED", "PUBLISHED"] as const;

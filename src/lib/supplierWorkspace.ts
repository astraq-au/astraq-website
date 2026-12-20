import type { CompanyDetails } from "./supplierApplication.js";
import type { Survey, SurveyFile } from "./supplierSurvey.js";

export const SUPPLIER_API = "/api/supplier";
export const SUPPLIER_BODY_LIMIT = 3 * 1024 * 1024;
// Each base64-encoded part fits in one request and one response.
export const FILE_PART_BYTES = 2 * 1024 * 1024;
export const WORKSPACE_PATH = "/supplier-registration/workspace";
export type SupplierStatus = "draft" | "submitted" | "returned" | "approved" | "rejected";
export type SupplierSummary = {
  id: string;
  company: CompanyDetails;
  createdAt: string;
  status: SupplierStatus;
  updatedAt: string;
  revision: number;
  /** Returned only to authorised reviewers. */
  reviewHistory?: { email: string | null; at: string; decision: ReviewDecision }[];
};
export type SupplierRecord = SupplierSummary & {
  survey: Survey;
  files: SurveyFile[];
  feedback: string;
  submittedAt?: string;
  reviewedAt?: string;
  noticeVersion?: string;
};
export type PortalSession = {
  local: boolean;
  user: { email: string; role: "admin" | "supplier"; superAdmin?: boolean } | null;
};
export type AdminRow = {
  email: string;
  superAdmin: boolean;
  status: "active" | "pending" | "disabled";
  version: string;
  updatedAt?: string;
};
export type AdminOperation = "add" | "disable" | "enable";
export type SupplierList = { rows: SupplierSummary[]; next: number | null };
export type ReviewDecision = "approved" | "returned" | "rejected";

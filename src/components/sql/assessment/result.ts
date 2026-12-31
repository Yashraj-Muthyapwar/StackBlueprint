/**
 * The two long assessments give points instead of one mark per question, and they also need valid
 * SQL and no critical mistakes. This event carries that result to the Commit Gate.
 */
export const SQL_ASSESSMENT_EVENT = "sql-assessment-result";

export type SqlAssessmentResult = {
  points: number;
  total: number;
  passScore: number;
  passed: boolean;
  /** Pass rules other than the points that are not met yet. */
  open: string[];
  /** Ids of the questions and challenges that were not fully correct. */
  missed: string[];
};

export const emitAssessmentResult = (detail: SqlAssessmentResult) =>
  window.dispatchEvent(new CustomEvent<SqlAssessmentResult>(SQL_ASSESSMENT_EVENT, { detail }));

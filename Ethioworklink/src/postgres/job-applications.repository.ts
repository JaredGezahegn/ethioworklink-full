import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { ApplicationStatus, CreateJobApplicationInput, JobApplicationRow } from "./types.js";

type ApplicationRecord = {
  id: string;
  job_id: string;
  job_title: string;
  seeker_id: string;
  seeker_name: string;
  seeker_email: string;
  company_id: string;
  status: string;
  date: string;
  cover_letter: string | null;
  created_at: Date | string;
};

function mapRow(row: ApplicationRecord): JobApplicationRow {
  return {
    id: row.id,
    jobId: row.job_id,
    jobTitle: row.job_title,
    seekerId: row.seeker_id,
    seekerName: row.seeker_name,
    seekerEmail: row.seeker_email,
    companyId: row.company_id,
    status: row.status as ApplicationStatus,
    date: row.date,
    coverLetter: row.cover_letter,
  };
}

export async function createJobApplication(input: CreateJobApplicationInput): Promise<JobApplicationRow> {
  const date = new Date().toISOString().split("T")[0];
  const result = await query<ApplicationRecord>(
    `INSERT INTO job_applications (id, job_id, job_title, seeker_id, seeker_name, seeker_email, company_id, date, cover_letter)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      randomUUID(),
      input.jobId,
      input.jobTitle,
      input.seekerId,
      input.seekerName,
      input.seekerEmail,
      input.companyId,
      date,
      input.coverLetter ?? null,
    ]
  );
  return mapRow(result.rows[0]);
}

export async function getApplicationsBySeeker(seekerId: string): Promise<JobApplicationRow[]> {
  const result = await query<ApplicationRecord>(
    `SELECT * FROM job_applications WHERE seeker_id = $1 ORDER BY created_at DESC`,
    [seekerId]
  );
  return result.rows.map(mapRow);
}

export async function getApplicationsByCompany(companyId: string): Promise<JobApplicationRow[]> {
  const result = await query<ApplicationRecord>(
    `SELECT * FROM job_applications WHERE company_id = $1 ORDER BY created_at DESC`,
    [companyId]
  );
  return result.rows.map(mapRow);
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus): Promise<JobApplicationRow | null> {
  const result = await query<ApplicationRecord>(
    `UPDATE job_applications SET status = $2 WHERE id = $1 RETURNING *`,
    [id, status]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

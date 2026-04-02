import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { CreateJobInput, JobRow } from "./types.js";

type JobRecord = {
  id: string;
  title: string;
  company_id: string;
  company_name: string;
  location: string;
  salary: string;
  description: string;
  requirements: string | null;
  created_at: Date | string;
};

function mapRow(row: JobRecord): JobRow {
  return {
    id: row.id,
    title: row.title,
    companyId: row.company_id,
    companyName: row.company_name,
    location: row.location,
    salary: row.salary,
    description: row.description,
    requirements: row.requirements,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listJobs(): Promise<JobRow[]> {
  const result = await query<JobRecord>(
    `SELECT * FROM jobs ORDER BY created_at DESC`
  );
  return result.rows.map(mapRow);
}

export async function getJobById(id: string): Promise<JobRow | null> {
  const result = await query<JobRecord>(
    `SELECT * FROM jobs WHERE id = $1`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function getJobsByCompany(companyId: string): Promise<JobRow[]> {
  const result = await query<JobRecord>(
    `SELECT * FROM jobs WHERE company_id = $1 ORDER BY created_at DESC`,
    [companyId]
  );
  return result.rows.map(mapRow);
}

export async function createJob(input: CreateJobInput): Promise<JobRow> {
  const result = await query<JobRecord>(
    `INSERT INTO jobs (id, title, company_id, company_name, location, salary, description, requirements)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      randomUUID(),
      input.title,
      input.companyId,
      input.companyName,
      input.location,
      input.salary,
      input.description,
      input.requirements ?? null,
    ]
  );
  return mapRow(result.rows[0]);
}

export async function updateJob(
  id: string,
  updates: Partial<Pick<JobRow, "title" | "location" | "salary" | "description" | "requirements">>
): Promise<JobRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let p = 2;

  if (updates.title !== undefined) { fields.push(`title = $${p++}`); values.push(updates.title); }
  if (updates.location !== undefined) { fields.push(`location = $${p++}`); values.push(updates.location); }
  if (updates.salary !== undefined) { fields.push(`salary = $${p++}`); values.push(updates.salary); }
  if (updates.description !== undefined) { fields.push(`description = $${p++}`); values.push(updates.description); }
  if (updates.requirements !== undefined) { fields.push(`requirements = $${p++}`); values.push(updates.requirements); }

  if (fields.length === 0) return getJobById(id);

  const result = await query<JobRecord>(
    `UPDATE jobs SET ${fields.join(", ")} WHERE id = $1 RETURNING *`,
    [id, ...values]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function deleteJob(id: string): Promise<boolean> {
  const result = await query(`DELETE FROM jobs WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}

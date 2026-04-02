import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { CompanyRow, CompanyStatus, CreateCompanyInput, SubscriptionPlan } from "./types.js";

type CompanyRecord = {
  id: string;
  company_name: string;
  owner_name: string;
  email: string;
  password_hash: string;
  category: string;
  location: string;
  description: string;
  status: string;
  rating: string | number;
  suspended: boolean;
  profile_picture: string | null;
  subscription_plan: string;
  created_at: Date | string;
};

function mapRow(row: CompanyRecord): CompanyRow {
  return {
    id: row.id,
    companyName: row.company_name,
    ownerName: row.owner_name,
    email: row.email,
    passwordHash: row.password_hash,
    category: row.category,
    location: row.location,
    description: row.description,
    status: row.status as CompanyStatus,
    rating: Number(row.rating),
    suspended: row.suspended,
    profilePicture: row.profile_picture,
    subscriptionPlan: row.subscription_plan as SubscriptionPlan,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function createCompany(input: CreateCompanyInput): Promise<CompanyRow> {
  const result = await query<CompanyRecord>(
    `INSERT INTO companies (id, company_name, owner_name, email, password_hash, category, location, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      randomUUID(),
      input.companyName,
      input.ownerName,
      input.email,
      input.passwordHash,
      input.category,
      input.location,
      input.description,
    ]
  );
  return mapRow(result.rows[0]);
}

export async function findCompanyByEmail(email: string): Promise<CompanyRow | null> {
  const result = await query<CompanyRecord>(
    `SELECT * FROM companies WHERE email = $1`,
    [email]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function findCompanyById(id: string): Promise<CompanyRow | null> {
  const result = await query<CompanyRecord>(
    `SELECT * FROM companies WHERE id = $1`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function listCompanies(): Promise<CompanyRow[]> {
  const result = await query<CompanyRecord>(
    `SELECT * FROM companies ORDER BY created_at DESC`
  );
  return result.rows.map(mapRow);
}

export async function updateCompanyStatus(id: string, status: CompanyStatus): Promise<CompanyRow | null> {
  const result = await query<CompanyRecord>(
    `UPDATE companies SET status = $2 WHERE id = $1 RETURNING *`,
    [id, status]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function suspendCompany(id: string): Promise<CompanyRow | null> {
  const result = await query<CompanyRecord>(
    `UPDATE companies SET suspended = TRUE, status = 'suspended' WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function updateCompanyProfile(
  id: string,
  updates: Partial<Pick<CompanyRow, "companyName" | "ownerName" | "category" | "location" | "description" | "profilePicture">>
): Promise<CompanyRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 2; // $1 is id

  if (updates.companyName !== undefined) { fields.push(`company_name = $${paramIndex++}`); values.push(updates.companyName); }
  if (updates.ownerName !== undefined) { fields.push(`owner_name = $${paramIndex++}`); values.push(updates.ownerName); }
  if (updates.category !== undefined) { fields.push(`category = $${paramIndex++}`); values.push(updates.category); }
  if (updates.location !== undefined) { fields.push(`location = $${paramIndex++}`); values.push(updates.location); }
  if (updates.description !== undefined) { fields.push(`description = $${paramIndex++}`); values.push(updates.description); }
  if (updates.profilePicture !== undefined) { fields.push(`profile_picture = $${paramIndex++}`); values.push(updates.profilePicture); }

  if (fields.length === 0) {
    return findCompanyById(id);
  }

  const result = await query<CompanyRecord>(
    `UPDATE companies SET ${fields.join(", ")} WHERE id = $1 RETURNING *`,
    [id, ...values]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function updateCompanyRating(id: string, rating: number): Promise<CompanyRow | null> {
  const result = await query<CompanyRecord>(
    `UPDATE companies SET rating = $2 WHERE id = $1 RETURNING *`,
    [id, rating]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function updateCompanySubscription(id: string, plan: SubscriptionPlan): Promise<CompanyRow | null> {
  const result = await query<CompanyRecord>(
    `UPDATE companies SET subscription_plan = $2 WHERE id = $1 RETURNING *`,
    [id, plan]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

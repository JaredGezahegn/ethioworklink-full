import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { CreateServiceInput, ServiceRow } from "./types.js";

type ServiceRecord = {
  id: string;
  title: string;
  category: string;
  location: string;
  company_id: string;
  company_name: string;
  description: string;
  price: string | null;
  rating: string | number;
  photos: string | string[];
  completed_date: string | null;
  client_name: string | null;
  created_at: Date | string;
};

function mapRow(row: ServiceRecord): ServiceRow {
  let photos: string[] = [];
  if (typeof row.photos === "string") {
    try { photos = JSON.parse(row.photos); } catch { photos = []; }
  } else if (Array.isArray(row.photos)) {
    photos = row.photos;
  }

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    location: row.location,
    companyId: row.company_id,
    companyName: row.company_name,
    description: row.description,
    price: row.price,
    rating: Number(row.rating),
    photos,
    completedDate: row.completed_date,
    clientName: row.client_name,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function listServices(): Promise<ServiceRow[]> {
  const result = await query<ServiceRecord>(
    `SELECT * FROM services ORDER BY created_at DESC`
  );
  return result.rows.map(mapRow);
}

export async function getServiceById(id: string): Promise<ServiceRow | null> {
  const result = await query<ServiceRecord>(
    `SELECT * FROM services WHERE id = $1`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function searchServices(
  keyword?: string,
  location?: string,
  category?: string
): Promise<ServiceRow[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  if (keyword) {
    conditions.push(`(LOWER(title) LIKE $${idx} OR LOWER(description) LIKE $${idx})`);
    params.push(`%${keyword.toLowerCase()}%`);
    idx++;
  }
  if (location) {
    conditions.push(`location = $${idx}`);
    params.push(location);
    idx++;
  }
  if (category) {
    conditions.push(`LOWER(category) = LOWER($${idx})`);
    params.push(category);
    idx++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await query<ServiceRecord>(
    `SELECT * FROM services ${where} ORDER BY created_at DESC`,
    params
  );
  return result.rows.map(mapRow);
}

export async function createService(input: CreateServiceInput): Promise<ServiceRow> {
  const result = await query<ServiceRecord>(
    `INSERT INTO services (id, title, category, location, company_id, company_name, description, price, photos, completed_date, client_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      randomUUID(),
      input.title,
      input.category,
      input.location,
      input.companyId,
      input.companyName,
      input.description,
      input.price ?? null,
      JSON.stringify(input.photos ?? []),
      input.completedDate ?? null,
      input.clientName ?? null,
    ]
  );
  return mapRow(result.rows[0]);
}

export async function updateService(
  id: string,
  updates: Partial<Pick<ServiceRow, "title" | "category" | "location" | "description" | "price" | "photos" | "completedDate" | "clientName">>
): Promise<ServiceRow | null> {
  const fields: string[] = [];
  const values: unknown[] = [];
  let p = 2;

  if (updates.title !== undefined) { fields.push(`title = $${p++}`); values.push(updates.title); }
  if (updates.category !== undefined) { fields.push(`category = $${p++}`); values.push(updates.category); }
  if (updates.location !== undefined) { fields.push(`location = $${p++}`); values.push(updates.location); }
  if (updates.description !== undefined) { fields.push(`description = $${p++}`); values.push(updates.description); }
  if (updates.price !== undefined) { fields.push(`price = $${p++}`); values.push(updates.price); }
  if (updates.photos !== undefined) { fields.push(`photos = $${p++}`); values.push(JSON.stringify(updates.photos)); }
  if (updates.completedDate !== undefined) { fields.push(`completed_date = $${p++}`); values.push(updates.completedDate); }
  if (updates.clientName !== undefined) { fields.push(`client_name = $${p++}`); values.push(updates.clientName); }

  if (fields.length === 0) return getServiceById(id);

  const result = await query<ServiceRecord>(
    `UPDATE services SET ${fields.join(", ")} WHERE id = $1 RETURNING *`,
    [id, ...values]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function deleteService(id: string): Promise<boolean> {
  const result = await query(`DELETE FROM services WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function updateServiceRating(id: string, rating: number): Promise<void> {
  await query(`UPDATE services SET rating = $2 WHERE id = $1`, [id, rating]);
}

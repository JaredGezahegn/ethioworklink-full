import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { CreateReviewInput, ServiceReviewRow } from "./types.js";

type ReviewRecord = {
  id: string;
  service_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  date: string;
  created_at: Date | string;
};

function mapRow(row: ReviewRecord): ServiceReviewRow {
  return {
    id: row.id,
    serviceId: row.service_id,
    userId: row.user_id,
    userName: row.user_name,
    rating: row.rating,
    comment: row.comment,
    date: row.date,
  };
}

export async function createReview(input: CreateReviewInput): Promise<ServiceReviewRow> {
  const date = new Date().toISOString().split("T")[0];
  const result = await query<ReviewRecord>(
    `INSERT INTO service_reviews (id, service_id, user_id, user_name, rating, comment, date)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [randomUUID(), input.serviceId, input.userId, input.userName, input.rating, input.comment, date]
  );
  return mapRow(result.rows[0]);
}

export async function getReviewsByService(serviceId: string): Promise<ServiceReviewRow[]> {
  const result = await query<ReviewRecord>(
    `SELECT * FROM service_reviews WHERE service_id = $1 ORDER BY created_at DESC`,
    [serviceId]
  );
  return result.rows.map(mapRow);
}

export async function getReviewsByCompany(companyId: string): Promise<ServiceReviewRow[]> {
  const result = await query<ReviewRecord>(
    `SELECT sr.* FROM service_reviews sr
     JOIN services s ON sr.service_id = s.id
     WHERE s.company_id = $1
     ORDER BY sr.created_at DESC`,
    [companyId]
  );
  return result.rows.map(mapRow);
}

export async function deleteReview(id: string): Promise<boolean> {
  const result = await query(`DELETE FROM service_reviews WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function getAverageRatingForService(serviceId: string): Promise<number> {
  const result = await query<{ avg: string | null }>(
    `SELECT AVG(rating)::NUMERIC(2,1) as avg FROM service_reviews WHERE service_id = $1`,
    [serviceId]
  );
  return result.rows[0]?.avg ? Number(result.rows[0].avg) : 0;
}

export async function getAverageRatingForCompany(companyId: string): Promise<number> {
  const result = await query<{ avg: string | null }>(
    `SELECT AVG(sr.rating)::NUMERIC(2,1) as avg FROM service_reviews sr
     JOIN services s ON sr.service_id = s.id
     WHERE s.company_id = $1`,
    [companyId]
  );
  return result.rows[0]?.avg ? Number(result.rows[0].avg) : 0;
}

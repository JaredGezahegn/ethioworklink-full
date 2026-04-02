import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { CreateServiceRequestInput, RequestStatus, ServiceRequestRow } from "./types.js";

type RequestRecord = {
  id: string;
  service_id: string;
  service_name: string;
  seeker_id: string;
  seeker_name: string;
  company_id: string;
  company_name: string;
  status: string;
  date: string;
  message: string | null;
  description: string | null;
  read: boolean;
  created_at: Date | string;
};

function mapRow(row: RequestRecord): ServiceRequestRow {
  return {
    id: row.id,
    serviceId: row.service_id,
    serviceName: row.service_name,
    seekerId: row.seeker_id,
    seekerName: row.seeker_name,
    companyId: row.company_id,
    companyName: row.company_name,
    status: row.status as RequestStatus,
    date: row.date,
    message: row.message,
    description: row.description,
    read: row.read,
  };
}

export async function listServiceRequests(): Promise<ServiceRequestRow[]> {
  const result = await query<RequestRecord>(
    `SELECT * FROM service_requests ORDER BY created_at DESC`
  );
  return result.rows.map(mapRow);
}

export async function getRequestsBySeeker(seekerId: string): Promise<ServiceRequestRow[]> {
  const result = await query<RequestRecord>(
    `SELECT * FROM service_requests WHERE seeker_id = $1 ORDER BY created_at DESC`,
    [seekerId]
  );
  return result.rows.map(mapRow);
}

export async function getRequestsByCompany(companyId: string): Promise<ServiceRequestRow[]> {
  const result = await query<RequestRecord>(
    `SELECT * FROM service_requests WHERE company_id = $1 ORDER BY created_at DESC`,
    [companyId]
  );
  return result.rows.map(mapRow);
}

export async function createServiceRequest(input: CreateServiceRequestInput): Promise<ServiceRequestRow> {
  const date = new Date().toISOString().split("T")[0];
  const result = await query<RequestRecord>(
    `INSERT INTO service_requests (id, service_id, service_name, seeker_id, seeker_name, company_id, company_name, date, message, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      randomUUID(),
      input.serviceId,
      input.serviceName,
      input.seekerId,
      input.seekerName,
      input.companyId,
      input.companyName,
      date,
      input.message ?? null,
      input.description ?? null,
    ]
  );
  return mapRow(result.rows[0]);
}

export async function updateRequestStatus(id: string, status: RequestStatus): Promise<ServiceRequestRow | null> {
  const result = await query<RequestRecord>(
    `UPDATE service_requests SET status = $2 WHERE id = $1 RETURNING *`,
    [id, status]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function markRequestAsRead(id: string): Promise<ServiceRequestRow | null> {
  const result = await query<RequestRecord>(
    `UPDATE service_requests SET read = TRUE WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function markAllRequestsAsRead(companyId: string): Promise<number> {
  const result = await query(
    `UPDATE service_requests SET read = TRUE WHERE company_id = $1 AND read = FALSE`,
    [companyId]
  );
  return result.rowCount ?? 0;
}

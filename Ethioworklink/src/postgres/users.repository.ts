import { randomUUID } from "node:crypto";
import { query } from "./db.js";
import type { CreateUserInput, UserRow } from "./types.js";

type UserRecord = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  location: string | null;
  suspended: boolean;
  created_at: Date | string;
};

function mapRow(row: UserRecord): UserRow {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role as UserRow["role"],
    location: row.location,
    suspended: row.suspended,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function createUser(input: CreateUserInput): Promise<UserRow> {
  const result = await query<UserRecord>(
    `INSERT INTO users (id, name, email, password_hash, role, location)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [randomUUID(), input.name, input.email, input.passwordHash, input.role, input.location ?? null]
  );
  return mapRow(result.rows[0]);
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const result = await query<UserRecord>(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function findUserById(id: string): Promise<UserRow | null> {
  const result = await query<UserRecord>(
    `SELECT * FROM users WHERE id = $1`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function listUsers(): Promise<UserRow[]> {
  const result = await query<UserRecord>(
    `SELECT * FROM users ORDER BY created_at DESC`
  );
  return result.rows.map(mapRow);
}

export async function suspendUser(id: string): Promise<UserRow | null> {
  const result = await query<UserRecord>(
    `UPDATE users SET suspended = TRUE WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

export async function activateUser(id: string): Promise<UserRow | null> {
  const result = await query<UserRecord>(
    `UPDATE users SET suspended = FALSE WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

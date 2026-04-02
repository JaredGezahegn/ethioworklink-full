import { Client, Pool, type QueryResult, type QueryResultRow } from "pg";
import { env } from "../config/env.js";
import {
  createCompaniesTableSql,
  createJobApplicationsTableSql,
  createJobsTableSql,
  createServiceRequestsTableSql,
  createServiceReviewsTableSql,
  createServicesTableSql,
  createUsersTableSql,
  dropTablesSql,
} from "./schema.js";
import { seedPostgresDemoData } from "./seed.js";

let pool: Pool | null = null;
let databaseEnsured = false;

function getDatabaseName(): string {
  const databaseUrl = new URL(env.DATABASE_URL);
  return databaseUrl.pathname.replace(/^\/+/, "");
}

function quoteIdentifier(value: string): string {
  return `"${value.replace(/"/g, "\"\"")}"`;
}

async function ensureDatabaseExists(): Promise<void> {
  if (databaseEnsured) {
    return;
  }

  const databaseName = getDatabaseName();

  if (!databaseName) {
    throw new Error("DATABASE_URL must include a database name.");
  }

  const maintenanceUrl = new URL(env.DATABASE_URL);
  maintenanceUrl.pathname = "/postgres";

  const adminClient = new Client({
    connectionString: maintenanceUrl.toString(),
    ssl: env.POSTGRES_SSL ? { rejectUnauthorized: false } : false
  });

  await adminClient.connect();

  try {
    const existingDatabase = await adminClient.query<{ datname: string }>(
      "SELECT datname FROM pg_database WHERE datname = $1",
      [databaseName]
    );

    if (existingDatabase.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${quoteIdentifier(databaseName)}`);
    }
  } finally {
    await adminClient.end();
  }

  databaseEnsured = true;
}

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      ssl: env.POSTGRES_SSL ? { rejectUnauthorized: false } : false
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}

async function applySchemaAndSeed(): Promise<void> {
  await query(dropTablesSql);
  await query(createUsersTableSql);
  await query(createCompaniesTableSql);
  await query(createServicesTableSql);
  await query(createServiceReviewsTableSql);
  await query(createJobsTableSql);
  await query(createServiceRequestsTableSql);
  await query(createJobApplicationsTableSql);
  await seedPostgresDemoData();
}

export async function initializePostgres(): Promise<void> {
  try {
    await applySchemaAndSeed();
  } catch (error) {
    if ((error as { code?: string }).code !== "3D000") {
      throw error;
    }

    await closePostgres();
    await ensureDatabaseExists();
    await applySchemaAndSeed();
  }
}

export async function closePostgres(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

import { Client } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const client = new Client({
  connectionString: 'postgresql://postgres:postgres@localhost:5432/postgres',
});

async function createDbs() {
  try {
    await client.connect();
    console.log('Connected to abstract postgres database.');

    const dbsToCreate = ['ethioworklink', 'ethioworklink_test'];

    for (const dbName of dbsToCreate) {
      const res = await client.query(`SELECT 1 FROM pg_database WHERE datname='${dbName}'`);
      if (res.rowCount === 0) {
        await client.query(`CREATE DATABASE ${dbName}`);
        console.log(`Database '${dbName}' created successfully.`);
      } else {
        console.log(`Database '${dbName}' already exists.`);
      }
    }
  } catch (err) {
    console.error('Error creating databases:', err);
  } finally {
    await client.end();
  }
}

createDbs();

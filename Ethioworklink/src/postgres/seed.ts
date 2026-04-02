import bcrypt from "bcryptjs";
import { query } from "./db.js";

const demoUsers = [
  {
    id: "admin-1",
    name: "Admin",
    email: "admin@ethioworklink.com",
    role: "admin",
    location: null,
  },
  {
    id: "seeker-1",
    name: "Abebe Kebede",
    email: "seeker@test.com",
    role: "seeker",
    location: "Addis Ababa",
  },
  {
    id: "seeker-2",
    name: "Sara Mengistu",
    email: "sara@email.com",
    role: "seeker",
    location: "Addis Ababa",
  },
];

const demoCompanies = [
  {
    id: "company-1",
    company_name: "Test Construction PLC",
    owner_name: "Marta Tesfaye",
    email: "company@test.com",
    category: "Construction",
    location: "Addis Ababa",
    description: "Professional construction services with over 10 years of experience",
    status: "approved",
    rating: 4.5,
  },
  {
    id: "company-2",
    company_name: "Ethio Electric Solutions",
    owner_name: "Tekle Hailu",
    email: "electric@test.com",
    category: "Electrician",
    location: "Addis Ababa",
    description: "Leading electrical services provider in Ethiopia with over 10 years of experience.",
    status: "approved",
    rating: 4.8,
  },
];

const demoServices = [
  {
    id: "service-1",
    title: "Residential Wiring",
    category: "Electrician",
    location: "Addis Ababa",
    company_id: "company-2",
    company_name: "Ethio Electric Solutions",
    description: "Complete residential wiring and electrical fixes.",
    price: "8000 ETB",
    rating: 4.8,
    photos: "[]",
  },
];

const demoJobs = [
  {
    id: "job-1",
    title: "Senior Electrician",
    company_id: "company-2",
    company_name: "Ethio Electric Solutions",
    location: "Addis Ababa",
    salary: "15,000 ETB/month",
    description: "Looking for an experienced electrician.",
    requirements: "5+ years experience",
  },
];

export async function seedPostgresDemoData(): Promise<void> {
  const passwordHash = await bcrypt.hash("password123", 10);

  for (const user of demoUsers) {
    await query(
      `INSERT INTO users (id, name, email, password_hash, role, location)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [user.id, user.name, user.email, passwordHash, user.role, user.location]
    );
  }

  for (const comp of demoCompanies) {
    await query(
      `INSERT INTO companies (id, company_name, owner_name, email, password_hash, category, location, description, status, rating)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [comp.id, comp.company_name, comp.owner_name, comp.email, passwordHash, comp.category, comp.location, comp.description, comp.status, comp.rating]
    );
  }

  for (const s of demoServices) {
    await query(
      `INSERT INTO services (id, title, category, location, company_id, company_name, description, price, rating, photos)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [s.id, s.title, s.category, s.location, s.company_id, s.company_name, s.description, s.price, s.rating, s.photos]
    );
  }

  for (const j of demoJobs) {
    await query(
      `INSERT INTO jobs (id, title, company_id, company_name, location, salary, description, requirements)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`,
      [j.id, j.title, j.company_id, j.company_name, j.location, j.salary, j.description, j.requirements]
    );
  }
}

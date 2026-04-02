// ── User ──
export type UserRole = "seeker" | "admin";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  location: string | null;
  suspended: boolean;
  createdAt: string;
};

export type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  location?: string;
};

// ── Company ──
export type CompanyStatus = "pending" | "approved" | "suspended";
export type SubscriptionPlan = "free" | "monthly" | "sixMonth" | "yearly";

export type CompanyRow = {
  id: string;
  companyName: string;
  ownerName: string;
  email: string;
  passwordHash: string;
  category: string;
  location: string;
  description: string;
  status: CompanyStatus;
  rating: number;
  suspended: boolean;
  profilePicture: string | null;
  subscriptionPlan: SubscriptionPlan;
  createdAt: string;
};

export type CreateCompanyInput = {
  companyName: string;
  ownerName: string;
  email: string;
  passwordHash: string;
  category: string;
  location: string;
  description: string;
};

// ── Service ──
export type ServiceRow = {
  id: string;
  title: string;
  category: string;
  location: string;
  companyId: string;
  companyName: string;
  description: string;
  price: string | null;
  rating: number;
  photos: string[];
  completedDate: string | null;
  clientName: string | null;
  createdAt: string;
};

export type CreateServiceInput = {
  title: string;
  category: string;
  location: string;
  companyId: string;
  companyName: string;
  description: string;
  price?: string;
  photos?: string[];
  completedDate?: string;
  clientName?: string;
};

// ── Service Review ──
export type ServiceReviewRow = {
  id: string;
  serviceId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
};

export type CreateReviewInput = {
  serviceId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
};

// ── Job ──
export type JobRow = {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  location: string;
  salary: string;
  description: string;
  requirements: string | null;
  createdAt: string;
};

export type CreateJobInput = {
  title: string;
  companyId: string;
  companyName: string;
  location: string;
  salary: string;
  description: string;
  requirements?: string;
};

// ── Service Request ──
export type RequestStatus = "pending" | "accepted" | "rejected" | "completed";

export type ServiceRequestRow = {
  id: string;
  serviceId: string;
  serviceName: string;
  seekerId: string;
  seekerName: string;
  companyId: string;
  companyName: string;
  status: RequestStatus;
  date: string;
  message: string | null;
  description: string | null;
  read: boolean;
};

export type CreateServiceRequestInput = {
  serviceId: string;
  serviceName: string;
  seekerId: string;
  seekerName: string;
  companyId: string;
  companyName: string;
  message?: string;
  description?: string;
};

// ── Job Application ──
export type ApplicationStatus = "applied" | "reviewing" | "accepted" | "rejected";

export type JobApplicationRow = {
  id: string;
  jobId: string;
  jobTitle: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  companyId: string;
  status: ApplicationStatus;
  date: string;
  coverLetter: string | null;
};

export type CreateJobApplicationInput = {
  jobId: string;
  jobTitle: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  companyId: string;
  coverLetter?: string;
};

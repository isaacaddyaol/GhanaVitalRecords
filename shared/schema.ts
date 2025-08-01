import { sqliteTable, text, integer, real, blob } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: text("role").notNull(), // 'registrar' | 'administrator'
  region: text("region"),
  town: text("town"),
  district: text("district"),
  isActive: integer("is_active", { mode: 'boolean' }).default(true),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now),
});

// Birth registrations table
export const birthRegistrations = sqliteTable("birth_registrations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  registrarId: integer("registrar_id").notNull().references(() => users.id),

  // Child information
  childFirstName: text("child_first_name").notNull(),
  childLastName: text("child_last_name").notNull(),
  dateOfBirth: integer("date_of_birth", { mode: 'timestamp' }).notNull(),
  gender: text("gender").notNull(),
  placeOfBirth: text("place_of_birth").notNull(),

  // Location information
  region: text("region").notNull(),
  town: text("town").notNull(),
  district: text("district").notNull(),

  // Parent information
  fatherName: text("father_name").notNull(),
  fatherGhanaCardNumber: text("father_ghana_card_number").notNull(),
  motherName: text("mother_name").notNull(),
  motherGhanaCardNumber: text("mother_ghana_card_number").notNull(),

  // Registration details
  certificateNumber: text("certificate_number").unique(),
  qrCode: text("qr_code"),
  status: text("status").default("pending"), // 'pending' | 'approved' | 'rejected'
  paymentStatus: text("payment_status").default("pending"), // 'pending' | 'completed' | 'failed'
  paymentAmount: real("payment_amount"),

  // Biometric data (stored as JSON text)
  biometricData: text("biometric_data"),

  // Documents (stored as JSON text)
  documents: text("documents"),

  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now),
});

// Death registrations table
export const deathRegistrations = sqliteTable("death_registrations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  registrarId: integer("registrar_id").notNull().references(() => users.id),

  // Deceased information
  deceasedFirstName: text("deceased_first_name").notNull(),
  deceasedLastName: text("deceased_last_name").notNull(),
  dateOfBirth: integer("date_of_birth", { mode: 'timestamp' }).notNull(),
  dateOfDeath: integer("date_of_death", { mode: 'timestamp' }).notNull(),
  gender: text("gender").notNull(),
  causeOfDeath: text("cause_of_death").notNull(),
  placeOfDeath: text("place_of_death").notNull(),

  // Location information
  region: text("region").notNull(),
  town: text("town").notNull(),
  district: text("district").notNull(),

  // Informant information
  informantName: text("informant_name").notNull(),
  informantRelation: text("informant_relation").notNull(),
  informantContact: text("informant_contact").notNull(),

  // Registration details
  certificateNumber: text("certificate_number").unique(),
  qrCode: text("qr_code"),
  status: text("status").default("pending"), // 'pending' | 'approved' | 'rejected'
  paymentStatus: text("payment_status").default("pending"), // 'pending' | 'completed' | 'failed'
  paymentAmount: real("payment_amount"),

  // Biometric data (stored as JSON text)
  biometricData: text("biometric_data"),

  // Documents (stored as JSON text)
  documents: text("documents"),

  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now),
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["registrar", "administrator"]),
});

export const birthRegistrationSchema = createInsertSchema(birthRegistrations).omit({
  id: true,
  registrarId: true,
  certificateNumber: true,
  qrCode: true,
  status: true,
  paymentStatus: true,
  paymentAmount: true,
  biometricData: true,
  createdAt: true,
  updatedAt: true,
  documents: true, // Added documents here
}).extend({
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  fatherGhanaCardNumber: z.string().min(1, "Father's Ghana Card number is required"),
  motherGhanaCardNumber: z.string().min(1, "Mother's Ghana Card number is required"),
});

export const deathRegistrationSchema = createInsertSchema(deathRegistrations).omit({
  id: true,
  registrarId: true,
  certificateNumber: true,
  qrCode: true,
  status: true,
  paymentStatus: true,
  paymentAmount: true,
  biometricData: true,
  createdAt: true,
  updatedAt: true,
  documents: true, // Added documents here
}).extend({
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  dateOfDeath: z.string().min(1, "Date of death is required"),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginData = z.infer<typeof loginSchema>;

export type BirthRegistration = typeof birthRegistrations.$inferSelect;
export type InsertBirthRegistration = z.infer<typeof birthRegistrationSchema>;

export type DeathRegistration = typeof deathRegistrations.$inferSelect;
export type InsertDeathRegistration = z.infer<typeof deathRegistrationSchema>;
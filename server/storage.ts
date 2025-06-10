import { 
  users, 
  birthRegistrations, 
  deathRegistrations, 
  type User, 
  type InsertUser,
  type BirthRegistration,
  type InsertBirthRegistration,
  type DeathRegistration,
  type InsertDeathRegistration
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, and } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserStatus(id: number, isActive: boolean): Promise<void>;

  // Birth registration operations
  createBirthRegistration(registration: Omit<InsertBirthRegistration, 'registrarId'> & { registrarId: number }): Promise<BirthRegistration>;
  getBirthRegistrations(registrarId?: number): Promise<BirthRegistration[]>;
  getBirthRegistrationById(id: number): Promise<BirthRegistration | undefined>;
  updateBirthRegistrationPayment(id: number, data: { paymentStatus: string; certificateNumber?: string; qrCode?: string; status?: string }): Promise<void>;
  updateBirthRegistrationStatus(id: number, status: string): Promise<void>;
  getPendingBirthRegistrations(): Promise<BirthRegistration[]>;

  // Death registration operations
  createDeathRegistration(registration: Omit<InsertDeathRegistration, 'registrarId'> & { registrarId: number }): Promise<DeathRegistration>;
  getDeathRegistrations(registrarId?: number): Promise<DeathRegistration[]>;
  getDeathRegistrationById(id: number): Promise<DeathRegistration | undefined>;
  updateDeathRegistrationPayment(id: number, data: { paymentStatus: string; certificateNumber?: string; qrCode?: string; status?: string }): Promise<void>;
  updateDeathRegistrationStatus(id: number, status: string): Promise<void>;
  getPendingDeathRegistrations(): Promise<DeathRegistration[]>;

  // Dashboard stats
  getDashboardStats(): Promise<{
    totalBirths: number;
    totalDeaths: number;
    pendingRegistrations: number;
    activeUsers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserStatus(id: number, isActive: boolean): Promise<void> {
    await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  // Birth registration operations
  async createBirthRegistration(registration: Omit<InsertBirthRegistration, 'registrarId'> & { registrarId: number }): Promise<BirthRegistration> {
    const [newRegistration] = await db
      .insert(birthRegistrations)
      .values({
        registrarId: registration.registrarId,
        childFirstName: registration.childFirstName,
        childLastName: registration.childLastName,
        dateOfBirth: registration.dateOfBirth,
        gender: registration.gender,
        placeOfBirth: registration.placeOfBirth,
        region: registration.region,
        town: registration.town,
        district: registration.district,
        fatherName: registration.fatherName,
        fatherGhanaCardNumber: registration.fatherGhanaCardNumber,
        motherName: registration.motherName,
        motherGhanaCardNumber: registration.motherGhanaCardNumber,
        paymentAmount: "30.00"
      })
      .returning();
    return newRegistration;
  }

  async getBirthRegistrations(registrarId?: number): Promise<BirthRegistration[]> {
    if (registrarId) {
      return await db
        .select()
        .from(birthRegistrations)
        .where(eq(birthRegistrations.registrarId, registrarId))
        .orderBy(desc(birthRegistrations.createdAt));
    }
    return await db
      .select()
      .from(birthRegistrations)
      .orderBy(desc(birthRegistrations.createdAt));
  }

  async getBirthRegistrationById(id: number): Promise<BirthRegistration | undefined> {
    const [registration] = await db
      .select()
      .from(birthRegistrations)
      .where(eq(birthRegistrations.id, id));
    return registration || undefined;
  }

  async updateBirthRegistrationPayment(id: number, data: { paymentStatus: string; certificateNumber?: string; qrCode?: string; status?: string }): Promise<void> {
    await db
      .update(birthRegistrations)
      .set({ 
        ...data,
        updatedAt: new Date()
      })
      .where(eq(birthRegistrations.id, id));
  }

  async updateBirthRegistrationStatus(id: number, status: string): Promise<void> {
    await db
      .update(birthRegistrations)
      .set({ status, updatedAt: new Date() })
      .where(eq(birthRegistrations.id, id));
  }

  async getPendingBirthRegistrations(): Promise<BirthRegistration[]> {
    return await db
      .select()
      .from(birthRegistrations)
      .where(eq(birthRegistrations.status, "pending"))
      .orderBy(desc(birthRegistrations.createdAt));
  }

  // Death registration operations
  async createDeathRegistration(registration: Omit<InsertDeathRegistration, 'registrarId'> & { registrarId: number }): Promise<DeathRegistration> {
    const [newRegistration] = await db
      .insert(deathRegistrations)
      .values({
        registrarId: registration.registrarId,
        deceasedFirstName: registration.deceasedFirstName,
        deceasedLastName: registration.deceasedLastName,
        dateOfBirth: registration.dateOfBirth,
        dateOfDeath: registration.dateOfDeath,
        gender: registration.gender,
        causeOfDeath: registration.causeOfDeath,
        placeOfDeath: registration.placeOfDeath,
        region: registration.region,
        town: registration.town,
        district: registration.district,
        informantName: registration.informantName,
        informantRelation: registration.informantRelation,
        informantContact: registration.informantContact,
        paymentAmount: "30.00"
      })
      .returning();
    return newRegistration;
  }

  async getDeathRegistrations(registrarId?: number): Promise<DeathRegistration[]> {
    if (registrarId) {
      return await db
        .select()
        .from(deathRegistrations)
        .where(eq(deathRegistrations.registrarId, registrarId))
        .orderBy(desc(deathRegistrations.createdAt));
    }
    return await db
      .select()
      .from(deathRegistrations)
      .orderBy(desc(deathRegistrations.createdAt));
  }

  async getDeathRegistrationById(id: number): Promise<DeathRegistration | undefined> {
    const [registration] = await db
      .select()
      .from(deathRegistrations)
      .where(eq(deathRegistrations.id, id));
    return registration || undefined;
  }

  async updateDeathRegistrationPayment(id: number, data: { paymentStatus: string; certificateNumber?: string; qrCode?: string; status?: string }): Promise<void> {
    await db
      .update(deathRegistrations)
      .set({ 
        ...data,
        updatedAt: new Date()
      })
      .where(eq(deathRegistrations.id, id));
  }

  async updateDeathRegistrationStatus(id: number, status: string): Promise<void> {
    await db
      .update(deathRegistrations)
      .set({ status, updatedAt: new Date() })
      .where(eq(deathRegistrations.id, id));
  }

  async getPendingDeathRegistrations(): Promise<DeathRegistration[]> {
    return await db
      .select()
      .from(deathRegistrations)
      .where(eq(deathRegistrations.status, "pending"))
      .orderBy(desc(deathRegistrations.createdAt));
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    totalBirths: number;
    totalDeaths: number;
    pendingRegistrations: number;
    activeUsers: number;
  }> {
    const [birthCount] = await db.select({ count: count() }).from(birthRegistrations);
    const [deathCount] = await db.select({ count: count() }).from(deathRegistrations);
    const [pendingBirthCount] = await db
      .select({ count: count() })
      .from(birthRegistrations)
      .where(eq(birthRegistrations.status, "pending"));
    const [pendingDeathCount] = await db
      .select({ count: count() })
      .from(deathRegistrations)
      .where(eq(deathRegistrations.status, "pending"));
    const [activeUserCount] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isActive, true));

    return {
      totalBirths: birthCount.count,
      totalDeaths: deathCount.count,
      pendingRegistrations: pendingBirthCount.count + pendingDeathCount.count,
      activeUsers: activeUserCount.count,
    };
  }
}

export const storage = new DatabaseStorage();

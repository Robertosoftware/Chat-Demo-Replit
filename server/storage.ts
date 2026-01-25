
import { db, pool } from "./db";
import { users, interactions, type User, type InsertUser, type Interaction, type InsertInteraction } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  getAllUsers(): Promise<User[]>;
  
  // Interaction operations
  createInteraction(interaction: InsertInteraction): Promise<Interaction>;
  getUserInteractions(userId: number, limit?: number): Promise<Interaction[]>;
  deleteUserInteraction(userId: number, interactionId: number): Promise<boolean>;
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor(sessionStore: session.Store) {
    this.sessionStore = sessionStore;
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.id);
  }

  async createInteraction(interaction: InsertInteraction): Promise<Interaction> {
    const [result] = await db.insert(interactions).values(interaction).returning();
    return result;
  }

  async getUserInteractions(userId: number, limit: number = 20): Promise<Interaction[]> {
    return await db.select()
      .from(interactions)
      .where(eq(interactions.userId, userId))
      .orderBy(desc(interactions.createdAt))
      .limit(limit);
  }

  async deleteUserInteraction(userId: number, interactionId: number): Promise<boolean> {
    const deleted = await db.delete(interactions)
      .where(and(eq(interactions.userId, userId), eq(interactions.id, interactionId)))
      .returning({ id: interactions.id });
    return deleted.length > 0;
  }
}

export const storage = new DatabaseStorage(new PostgresSessionStore({
  pool,
  createTableIfMissing: true,
}));

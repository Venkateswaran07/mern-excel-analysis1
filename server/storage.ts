import {
  users,
  excelFiles,
  charts,
  type User,
  type InsertUser,
  type ExcelFile,
  type InsertExcelFile,
  type Chart,
  type InsertChart,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  getUsersByRole(role: "user" | "admin" | "superadmin"): Promise<User[]>;
  getAllUsers(): Promise<User[]>;

  // File operations
  createFile(file: InsertExcelFile): Promise<ExcelFile>;
  getFile(id: string): Promise<ExcelFile | undefined>;
  getFilesByUser(userId: string): Promise<ExcelFile[]>;
  getFilesByStatus(status: "pending" | "approved" | "rejected"): Promise<ExcelFile[]>;
  updateFileStatus(id: string, status: "pending" | "approved" | "rejected", approvedBy?: string): Promise<ExcelFile>;
  getApprovedFilesByUser(userId: string): Promise<ExcelFile[]>;
  getAllFiles(): Promise<ExcelFile[]>;

  // Chart operations
  createChart(chart: InsertChart): Promise<Chart>;
  getChart(id: string): Promise<Chart | undefined>;
  getChartsByUser(userId: string): Promise<Chart[]>;
  getChartsByFile(fileId: string): Promise<Chart[]>;
  deleteChart(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getUsersByRole(role: "user" | "admin" | "superadmin"): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // File operations
  async createFile(insertFile: InsertExcelFile): Promise<ExcelFile> {
    const [file] = await db.insert(excelFiles).values([insertFile]).returning();
    return file;
  }

  async getFile(id: string): Promise<ExcelFile | undefined> {
    const [file] = await db.select().from(excelFiles).where(eq(excelFiles.id, id));
    return file;
  }

  async getFilesByUser(userId: string): Promise<ExcelFile[]> {
    return await db
      .select()
      .from(excelFiles)
      .where(eq(excelFiles.uploadedBy, userId))
      .orderBy(desc(excelFiles.createdAt));
  }

  async getFilesByStatus(status: "pending" | "approved" | "rejected"): Promise<ExcelFile[]> {
    return await db
      .select()
      .from(excelFiles)
      .where(eq(excelFiles.status, status))
      .orderBy(desc(excelFiles.createdAt));
  }

  async updateFileStatus(
    id: string,
    status: "pending" | "approved" | "rejected",
    approvedBy?: string
  ): Promise<ExcelFile> {
    const [file] = await db
      .update(excelFiles)
      .set({
        status,
        approvedBy,
        updatedAt: new Date(),
      })
      .where(eq(excelFiles.id, id))
      .returning();
    return file;
  }

  async getApprovedFilesByUser(userId: string): Promise<ExcelFile[]> {
    return await db
      .select()
      .from(excelFiles)
      .where(and(eq(excelFiles.uploadedBy, userId), eq(excelFiles.status, "approved")))
      .orderBy(desc(excelFiles.createdAt));
  }

  async getAllFiles(): Promise<ExcelFile[]> {
    return await db.select().from(excelFiles).orderBy(desc(excelFiles.createdAt));
  }

  // Chart operations
  async createChart(insertChart: InsertChart): Promise<Chart> {
    const [chart] = await db.insert(charts).values(insertChart).returning();
    return chart;
  }

  async getChart(id: string): Promise<Chart | undefined> {
    const [chart] = await db.select().from(charts).where(eq(charts.id, id));
    return chart;
  }

  async getChartsByUser(userId: string): Promise<Chart[]> {
    return await db
      .select()
      .from(charts)
      .where(eq(charts.createdBy, userId))
      .orderBy(desc(charts.createdAt));
  }

  async getChartsByFile(fileId: string): Promise<Chart[]> {
    return await db
      .select()
      .from(charts)
      .where(eq(charts.fileId, fileId))
      .orderBy(desc(charts.createdAt));
  }

  async deleteChart(id: string): Promise<void> {
    await db.delete(charts).where(eq(charts.id, id));
  }
}

export const storage = new DatabaseStorage();

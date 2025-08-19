import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["user", "admin", "superadmin"]);
export const fileStatusEnum = pgEnum("file_status", ["pending", "approved", "rejected"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  role: userRoleEnum("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  isApproved: boolean("is_approved").notNull().default(false), // For admin approval by super admin
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Excel files table
export const excelFiles = pgTable("excel_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: varchar("filename").notNull(),
  originalName: varchar("original_name").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  status: fileStatusEnum("status").notNull().default("pending"),
  uploadedBy: varchar("uploaded_by").notNull(),
  approvedBy: varchar("approved_by"),
  filePath: varchar("file_path").notNull(),
  columnHeaders: jsonb("column_headers").$type<string[]>(),
  metadata: jsonb("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Charts table
export const charts = pgTable("charts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  chartType: varchar("chart_type").notNull(), // bar, line, pie, scatter, column, 3dbar
  fileId: varchar("file_id").notNull(),
  createdBy: varchar("created_by").notNull(),
  xAxis: varchar("x_axis").notNull(),
  yAxis: varchar("y_axis").notNull(),
  chartData: jsonb("chart_data").$type<any>(),
  chartConfig: jsonb("chart_config").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  uploadedFiles: many(excelFiles, { relationName: "uploader" }),
  approvedFiles: many(excelFiles, { relationName: "approver" }),
  charts: many(charts),
}));

export const excelFilesRelations = relations(excelFiles, ({ one, many }) => ({
  uploader: one(users, {
    fields: [excelFiles.uploadedBy],
    references: [users.id],
    relationName: "uploader",
  }),
  approver: one(users, {
    fields: [excelFiles.approvedBy],
    references: [users.id],
    relationName: "approver",
  }),
  charts: many(charts),
}));

export const chartsRelations = relations(charts, ({ one }) => ({
  file: one(excelFiles, {
    fields: [charts.fileId],
    references: [excelFiles.id],
  }),
  creator: one(users, {
    fields: [charts.createdBy],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertExcelFileSchema = createInsertSchema(excelFiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChartSchema = createInsertSchema(charts).omit({
  id: true,
  createdAt: true,
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["user", "admin", "superadmin"]).optional(),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type ExcelFile = typeof excelFiles.$inferSelect;
export type InsertExcelFile = z.infer<typeof insertExcelFileSchema>;
export type Chart = typeof charts.$inferSelect;
export type InsertChart = z.infer<typeof insertChartSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;

import { User, ExcelFile, Chart } from '../shared/schema-mongo';
import type { IUser, IExcelFile, IChart } from '../shared/schema-mongo';

export interface IStorage {
  // User operations
  getUser(id: string): Promise<IUser | undefined>;
  getUserByEmail(email: string): Promise<IUser | undefined>;
  createUser(user: Partial<IUser>): Promise<IUser>;
  updateUser(id: string, updates: Partial<IUser>): Promise<IUser>;
  getUsersByRole(role: "user" | "admin" | "superadmin"): Promise<IUser[]>;
  getAllUsers(): Promise<IUser[]>;

  // File operations
  createFile(file: Partial<IExcelFile>): Promise<IExcelFile>;
  getFile(id: string): Promise<IExcelFile | undefined>;
  getFilesByUser(userId: string): Promise<IExcelFile[]>;
  getFilesByStatus(status: "pending" | "approved" | "rejected"): Promise<IExcelFile[]>;
  updateFileStatus(id: string, status: "pending" | "approved" | "rejected", approvedBy?: string): Promise<IExcelFile>;
  getApprovedFilesByUser(userId: string): Promise<IExcelFile[]>;
  getAllFiles(): Promise<IExcelFile[]>;

  // Chart operations
  createChart(chart: Partial<IChart>): Promise<IChart>;
  getChart(id: string): Promise<IChart | undefined>;
  getChartsByUser(userId: string): Promise<IChart[]>;
  getChartsByFile(fileId: string): Promise<IChart[]>;
  deleteChart(id: string): Promise<void>;
}

export class MongoStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<IUser | undefined> {
    const user = await User.findById(id);
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<IUser | undefined> {
    const user = await User.findOne({ email });
    return user || undefined;
  }

  async createUser(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return await user.save();
  }

  async updateUser(id: string, updates: Partial<IUser>): Promise<IUser> {
    const user = await User.findByIdAndUpdate(id, updates, { new: true });
    if (!user) throw new Error('User not found');
    return user;
  }

  async getUsersByRole(role: "user" | "admin" | "superadmin"): Promise<IUser[]> {
    return await User.find({ role }).sort({ createdAt: -1 });
  }

  async getAllUsers(): Promise<IUser[]> {
    return await User.find().sort({ createdAt: -1 });
  }

  // File operations
  async createFile(fileData: Partial<IExcelFile>): Promise<IExcelFile> {
    const file = new ExcelFile(fileData);
    return await file.save();
  }

  async getFile(id: string): Promise<IExcelFile | undefined> {
    const file = await ExcelFile.findById(id);
    return file || undefined;
  }

  async getFilesByUser(userId: string): Promise<IExcelFile[]> {
    return await ExcelFile.find({ uploadedBy: userId }).sort({ createdAt: -1 });
  }

  async getFilesByStatus(status: "pending" | "approved" | "rejected"): Promise<IExcelFile[]> {
    return await ExcelFile.find({ status }).sort({ createdAt: -1 });
  }

  async updateFileStatus(
    id: string,
    status: "pending" | "approved" | "rejected",
    approvedBy?: string
  ): Promise<IExcelFile> {
    const file = await ExcelFile.findByIdAndUpdate(id, { status, approvedBy }, { new: true });
    if (!file) throw new Error('File not found');
    return file;
  }

  async getApprovedFilesByUser(userId: string): Promise<IExcelFile[]> {
    return await ExcelFile.find({ 
      uploadedBy: userId, 
      status: 'approved' 
    }).sort({ createdAt: -1 });
  }

  async getAllFiles(): Promise<IExcelFile[]> {
    return await ExcelFile.find().sort({ createdAt: -1 });
  }

  // Chart operations
  async createChart(chartData: Partial<IChart>): Promise<IChart> {
    const chart = new Chart(chartData);
    return await chart.save();
  }

  async getChart(id: string): Promise<IChart | undefined> {
    const chart = await Chart.findById(id);
    return chart || undefined;
  }

  async getChartsByUser(userId: string): Promise<IChart[]> {
    return await Chart.find({ createdBy: userId }).sort({ createdAt: -1 });
  }

  async getChartsByFile(fileId: string): Promise<IChart[]> {
    return await Chart.find({ fileId }).sort({ createdAt: -1 });
  }

  async deleteChart(id: string): Promise<void> {
    await Chart.findByIdAndDelete(id);
  }
}

export const storage = new MongoStorage();
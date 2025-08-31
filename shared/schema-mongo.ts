import mongoose, { Schema, Document } from 'mongoose';

// User Schema
export interface IUser extends Document {
  _id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin' | 'superadmin';
  isActive: boolean;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
  isActive: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false }
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', userSchema);

// Excel File Schema
export interface IExcelFile extends Document {
  _id: string;
  filename: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  status: 'pending' | 'approved' | 'rejected';
  uploadedBy: string;
  approvedBy?: string;
  filePath: string;
  columnHeaders: string[];
  metadata: {
    sheetNames: string[];
    rowCount: number;
    columnCount: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const excelFileSchema = new Schema<IExcelFile>({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  mimeType: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
  uploadedBy: { type: String, required: true, ref: 'User' },
  approvedBy: { type: String, ref: 'User' },
  filePath: { type: String, required: true },
  columnHeaders: [{ type: String }],
  metadata: {
    sheetNames: [{ type: String }],
    rowCount: { type: Number, required: true },
    columnCount: { type: Number, required: true }
  }
}, { timestamps: true });

export const ExcelFile = mongoose.model<IExcelFile>('ExcelFile', excelFileSchema);

// Chart Schema
export interface IChart extends Document {
  _id: string;
  title: string;
  chartType: string;
  fileId: string;
  createdBy: string;
  xAxis: string;
  yAxis: string;
  chartData: any;
  chartConfig: any;
  createdAt: Date;
  updatedAt: Date;
}

const chartSchema = new Schema<IChart>({
  title: { type: String, required: true },
  chartType: { type: String, required: true },
  fileId: { type: String, required: true, ref: 'ExcelFile' },
  createdBy: { type: String, required: true, ref: 'User' },
  xAxis: { type: String, required: true },
  yAxis: { type: String, required: true },
  chartData: { type: Schema.Types.Mixed, required: true },
  chartConfig: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true });

export const Chart = mongoose.model<IChart>('Chart', chartSchema);

// Type exports for compatibility
export type User = IUser;
export type ExcelFile = IExcelFile;
export type Chart = IChart;
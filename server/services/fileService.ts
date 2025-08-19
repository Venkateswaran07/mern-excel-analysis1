import multer from 'multer';
import path from 'path';
import fs from 'fs';
import XLSX from 'xlsx';
import { v4 as uuidv4 } from 'uuid';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel', // .xls
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only Excel files (.xlsx, .xls) are allowed'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

export interface ExcelData {
  headers: string[];
  data: any[][];
  sheetNames: string[];
}

export const parseExcelFile = (filePath: string): ExcelData => {
  try {
    console.log('Attempting to parse Excel file:', filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error('File does not exist');
    }
    
    // Read the file as buffer first to check if it's valid
    const buffer = fs.readFileSync(filePath);
    console.log('File size:', buffer.length, 'bytes');
    
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetNames = workbook.SheetNames;
    
    if (!sheetNames || sheetNames.length === 0) {
      throw new Error('No sheets found in Excel file');
    }
    
    console.log('Sheet names:', sheetNames);
    
    // Use the first sheet by default
    const firstSheetName = sheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    
    if (!worksheet) {
      throw new Error('Could not access worksheet');
    }
    
    // Convert to JSON with header option
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length === 0) {
      throw new Error('Excel file contains no data');
    }
    
    console.log('Parsed rows:', jsonData.length);
    
    const headers = (jsonData[0] as any[]).map(header => String(header || ''));
    const data = jsonData.slice(1) as any[][];
    
    const filteredHeaders = headers.filter(h => h && h.toString().trim() !== '');
    const filteredData = data.filter(row => row.some(cell => cell !== undefined && cell !== null && cell !== ''));
    
    console.log('Headers:', filteredHeaders);
    console.log('Data rows:', filteredData.length);
    
    return {
      headers: filteredHeaders,
      data: filteredData,
      sheetNames,
    };
  } catch (error) {
    console.error('Excel parsing error:', error);
    throw new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const deleteFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

export const getFileInfo = (file: Express.Multer.File) => {
  return {
    filename: file.filename,
    originalName: file.originalname,
    fileSize: file.size,
    mimeType: file.mimetype,
    filePath: file.path,
  };
};

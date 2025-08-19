import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from 'jsonwebtoken';
import { storage } from "./storage";
import { 
  authenticateToken, 
  requireSuperAdmin, 
  requireAdminOrSuperAdmin,
  requireAuthenticated,
  generateToken,
  hashPassword,
  comparePassword,
  type AuthRequest 
} from "./middleware/auth";
import { upload, parseExcelFile, getFileInfo, deleteFile } from "./services/fileService";
import { generateChartData, getChartTypes } from "./services/chartService";
import { notificationService } from "./services/notificationService";
import { loginSchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password, role } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.isActive) {
        return res.status(401).json({ message: "Account is deactivated" });
      }

      // Check role-specific conditions
      if (role && user.role !== role) {
        return res.status(401).json({ message: "Invalid role for this account" });
      }

      if (user.role === 'admin' && !user.isApproved) {
        return res.status(401).json({ message: "Admin account pending super admin approval" });
      }

      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user.id, user.role);
      
      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json({ 
        token, 
        user: userWithoutPassword,
        message: "Login successful" 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await hashPassword(userData.password);
      
      // For the first user, make them super admin
      const allUsers = await storage.getAllUsers();
      const isFirstUser = allUsers.length === 0;
      
      const newUser = await storage.createUser({
        ...userData,
        password: hashedPassword,
        role: isFirstUser ? 'superadmin' : userData.role || 'user',
        isApproved: isFirstUser || userData.role === 'user', // Auto-approve users and first super admin
      });

      const { password: _, ...userWithoutPassword } = newUser;
      res.status(201).json({ 
        user: userWithoutPassword,
        message: "User created successfully" 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", requireAuthenticated, async (req: AuthRequest, res) => {
    const { password: _, ...userWithoutPassword } = req.user!;
    res.json(userWithoutPassword);
  });

  // User management routes
  app.get("/api/users", requireAdminOrSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch("/api/users/:id/approve", requireSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const user = await storage.updateUser(id, { isApproved: true });
      const { password: _, ...userWithoutPassword } = user;
      
      // Send notification to approved admin
      notificationService.notifyAdminApproved(
        user.id,
        user.email,
        req.user!.id
      );
      
      res.json({ user: userWithoutPassword, message: "User approved successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to approve user" });
    }
  });

  app.patch("/api/users/:id/deactivate", requireSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const user = await storage.updateUser(id, { isActive: false });
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, message: "User deactivated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to deactivate user" });
    }
  });

  // File upload routes
  app.post("/api/files/upload", requireAuthenticated, upload.single('file'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileInfo = getFileInfo(req.file);
      
      try {
        // Parse Excel file to get column headers
        const excelData = parseExcelFile(req.file.path);
        
        const file = await storage.createFile({
          ...fileInfo,
          uploadedBy: req.user!.id,
          columnHeaders: excelData.headers,
          metadata: {
            sheetNames: excelData.sheetNames,
            rowCount: excelData.data.length,
            columnCount: excelData.headers.length,
          },
        });

        // Send notification to super admins about new file upload
        notificationService.notifyFileUploaded(
          req.user!.id,
          fileInfo.originalName,
          file.id
        );

        res.status(201).json({ file, message: "File uploaded successfully" });
      } catch (parseError) {
        // Delete uploaded file if parsing fails
        deleteFile(req.file.path);
        throw parseError;
      }
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to upload file" 
      });
    }
  });

  app.get("/api/files", requireAuthenticated, async (req: AuthRequest, res) => {
    try {
      const files = await storage.getFilesByUser(req.user!.id);
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  app.get("/api/files/approved", requireAuthenticated, async (req: AuthRequest, res) => {
    try {
      const files = await storage.getApprovedFilesByUser(req.user!.id);
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch approved files" });
    }
  });

  app.get("/api/files/pending", requireSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const files = await storage.getFilesByStatus('pending');
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pending files" });
    }
  });

  app.patch("/api/files/:id/approve", requireSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const file = await storage.updateFileStatus(id, 'approved', req.user!.id);
      
      // Send notification to file uploader
      notificationService.notifyFileApproved(
        file.uploadedBy,
        file.originalName,
        file.id,
        req.user!.id
      );
      
      res.json({ file, message: "File approved successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to approve file" });
    }
  });

  app.patch("/api/files/:id/reject", requireSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const file = await storage.updateFileStatus(id, 'rejected', req.user!.id);
      
      // Send notification to file uploader
      notificationService.notifyFileRejected(
        file.uploadedBy,
        file.originalName,
        file.id,
        req.user!.id
      );
      
      res.json({ file, message: "File rejected successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reject file" });
    }
  });

  // Chart routes
  app.post("/api/charts", requireAuthenticated, async (req: AuthRequest, res) => {
    try {
      const { fileId, chartType, xAxis, yAxis, title } = req.body;
      
      if (!fileId || !chartType || !xAxis || !yAxis) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const { data, config } = await generateChartData(fileId, xAxis, yAxis, chartType);
      
      const chart = await storage.createChart({
        title: title || config.title,
        chartType,
        fileId,
        createdBy: req.user!.id,
        xAxis,
        yAxis,
        chartData: data,
        chartConfig: config,
      });

      res.status(201).json({ chart, message: "Chart created successfully" });
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to create chart" 
      });
    }
  });

  app.get("/api/charts", requireAuthenticated, async (req: AuthRequest, res) => {
    try {
      const charts = await storage.getChartsByUser(req.user!.id);
      res.json(charts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch charts" });
    }
  });

  app.get("/api/charts/types", (req, res) => {
    res.json(getChartTypes());
  });

  app.delete("/api/charts/:id", requireAuthenticated, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      
      // Verify chart belongs to user
      const chart = await storage.getChart(id);
      if (!chart || chart.createdBy !== req.user!.id) {
        return res.status(404).json({ message: "Chart not found" });
      }

      await storage.deleteChart(id);
      res.json({ message: "Chart deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete chart" });
    }
  });

  // Statistics routes
  app.get("/api/stats", requireAuthenticated, async (req: AuthRequest, res) => {
    try {
      const userFiles = await storage.getFilesByUser(req.user!.id);
      const userCharts = await storage.getChartsByUser(req.user!.id);
      
      const stats = {
        totalFiles: userFiles.length,
        approvedFiles: userFiles.filter(f => f.status === 'approved').length,
        pendingFiles: userFiles.filter(f => f.status === 'pending').length,
        rejectedFiles: userFiles.filter(f => f.status === 'rejected').length,
        chartsCreated: userCharts.length,
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  app.get("/api/admin/stats", requireSuperAdmin, async (req: AuthRequest, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const allFiles = await storage.getAllFiles();
      const pendingFiles = await storage.getFilesByStatus('pending');
      
      const stats = {
        totalUsers: allUsers.length,
        adminUsers: allUsers.filter(u => u.role === 'admin').length,
        pendingApprovals: pendingFiles.length,
        totalFiles: allFiles.length,
        approvedFiles: allFiles.filter(f => f.status === 'approved').length,
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch admin statistics" });
    }
  });

  const httpServer = createServer(app);
  
  // Initialize WebSocket notification service
  notificationService.initialize(httpServer);
  
  return httpServer;
}

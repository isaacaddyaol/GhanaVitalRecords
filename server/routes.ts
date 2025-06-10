import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, birthRegistrationSchema, deathRegistrationSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "ghana-vital-records-secret";

// Authentication middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
}

// Role-based authorization middleware
function authorizeRole(roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

// Utility functions
function generateCertificateNumber(type: string): string {
  const prefix = type === "birth" ? "BC" : "DC";
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substr(2, 6).toUpperCase();
  return `${prefix}-${year}-ACC-${random}`;
}

function generateQRCode(certificateNumber: string): string {
  // In a real implementation, this would generate an actual QR code
  // For now, we'll return a mock QR code data URL
  return `qr_${certificateNumber}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, role } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      if (user.role !== role) {
        return res.status(401).json({ message: "Invalid role for this user" });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );
      
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          region: user.region,
          town: user.town,
          district: user.district,
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        region: user.region,
        town: user.town,
        district: user.district,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to fetch user data" });
    }
  });

  // Birth registration routes
  app.post("/api/registrations/birth", authenticateToken, authorizeRole(["registrar", "administrator"]), async (req: any, res) => {
    try {
      const registrationData = birthRegistrationSchema.parse(req.body);
      
      const registration = await storage.createBirthRegistration({
        ...registrationData,
        dateOfBirth: new Date(registrationData.dateOfBirth),
        registrarId: req.user.id,
      });
      
      res.status(201).json(registration);
    } catch (error) {
      console.error("Birth registration error:", error);
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.get("/api/registrations/birth", authenticateToken, async (req: any, res) => {
    try {
      const registrations = await storage.getBirthRegistrations(req.user.role === "administrator" ? undefined : req.user.id);
      res.json(registrations);
    } catch (error) {
      console.error("Get birth registrations error:", error);
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  app.get("/api/registrations/birth/:id", authenticateToken, async (req: any, res) => {
    try {
      const registration = await storage.getBirthRegistrationById(parseInt(req.params.id));
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      // Check if user has permission to view this registration
      if (req.user.role !== "administrator" && registration.registrarId !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(registration);
    } catch (error) {
      console.error("Get birth registration error:", error);
      res.status(500).json({ message: "Failed to fetch registration" });
    }
  });

  // Death registration routes
  app.post("/api/registrations/death", authenticateToken, authorizeRole(["registrar", "administrator"]), async (req: any, res) => {
    try {
      const registrationData = deathRegistrationSchema.parse(req.body);
      
      const registration = await storage.createDeathRegistration({
        ...registrationData,
        dateOfBirth: new Date(registrationData.dateOfBirth),
        dateOfDeath: new Date(registrationData.dateOfDeath),
        registrarId: req.user.id,
      });
      
      res.status(201).json(registration);
    } catch (error) {
      console.error("Death registration error:", error);
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.get("/api/registrations/death", authenticateToken, async (req: any, res) => {
    try {
      const registrations = await storage.getDeathRegistrations(req.user.role === "administrator" ? undefined : req.user.id);
      res.json(registrations);
    } catch (error) {
      console.error("Get death registrations error:", error);
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  app.get("/api/registrations/death/:id", authenticateToken, async (req: any, res) => {
    try {
      const registration = await storage.getDeathRegistrationById(parseInt(req.params.id));
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      // Check if user has permission to view this registration
      if (req.user.role !== "administrator" && registration.registrarId !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(registration);
    } catch (error) {
      console.error("Get death registration error:", error);
      res.status(500).json({ message: "Failed to fetch registration" });
    }
  });

  // Payment processing
  app.post("/api/payments/process", authenticateToken, async (req: any, res) => {
    try {
      const { registrationId, type, paymentMethod, paymentDetails } = req.body;
      
      // Mock payment processing
      const isPaymentSuccessful = Math.random() > 0.1; // 90% success rate
      
      if (isPaymentSuccessful) {
        // Generate certificate number and QR code
        const certificateNumber = generateCertificateNumber(type);
        const qrCode = generateQRCode(certificateNumber);
        
        if (type === "birth") {
          await storage.updateBirthRegistrationPayment(registrationId, {
            paymentStatus: "completed",
            certificateNumber,
            qrCode,
            status: "approved"
          });
        } else {
          await storage.updateDeathRegistrationPayment(registrationId, {
            paymentStatus: "completed",
            certificateNumber,
            qrCode,
            status: "approved"
          });
        }
        
        res.json({
          success: true,
          certificateNumber,
          qrCode,
          message: "Payment processed successfully"
        });
      } else {
        res.status(400).json({
          success: false,
          message: "Payment processing failed. Please try again."
        });
      }
    } catch (error) {
      console.error("Payment processing error:", error);
      res.status(500).json({ message: "Payment processing failed" });
    }
  });

  // Admin routes
  app.get("/api/admin/dashboard-stats", authenticateToken, authorizeRole(["administrator"]), async (req: any, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/admin/pending-approvals", authenticateToken, authorizeRole(["administrator"]), async (req: any, res) => {
    try {
      const pendingBirths = await storage.getPendingBirthRegistrations();
      const pendingDeaths = await storage.getPendingDeathRegistrations();
      
      res.json({
        births: pendingBirths,
        deaths: pendingDeaths
      });
    } catch (error) {
      console.error("Pending approvals error:", error);
      res.status(500).json({ message: "Failed to fetch pending approvals" });
    }
  });

  app.post("/api/admin/approve/:type/:id", authenticateToken, authorizeRole(["administrator"]), async (req: any, res) => {
    try {
      const { type, id } = req.params;
      const { action } = req.body; // 'approve' or 'reject'
      
      if (type === "birth") {
        await storage.updateBirthRegistrationStatus(parseInt(id), action === "approve" ? "approved" : "rejected");
      } else {
        await storage.updateDeathRegistrationStatus(parseInt(id), action === "approve" ? "approved" : "rejected");
      }
      
      res.json({ message: `Registration ${action}d successfully` });
    } catch (error) {
      console.error("Approval error:", error);
      res.status(500).json({ message: "Failed to update registration status" });
    }
  });

  // User management routes
  app.get("/api/admin/users", authenticateToken, authorizeRole(["administrator"]), async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove password from response
      const safeUsers = users.map(user => {
        const { password, ...safeUser } = user;
        return safeUser;
      });
      res.json(safeUsers);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/admin/users", authenticateToken, authorizeRole(["administrator"]), async (req: any, res) => {
    try {
      const userData = req.body;
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      // Remove password from response
      const { password, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error("Create user error:", error);
      res.status(400).json({ message: "Failed to create user" });
    }
  });

  app.put("/api/admin/users/:id/status", authenticateToken, authorizeRole(["administrator"]), async (req: any, res) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      
      await storage.updateUserStatus(parseInt(id), isActive);
      res.json({ message: "User status updated successfully" });
    } catch (error) {
      console.error("Update user status error:", error);
      res.status(500).json({ message: "Failed to update user status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

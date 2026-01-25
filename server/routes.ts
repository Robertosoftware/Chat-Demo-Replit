
import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { ProductType, UserRole } from "@shared/schema";
import { z } from "zod";

// Mock AI Logic
function getMockResponse(productType: string, input: any) {
  switch (productType) {
    case ProductType.VALUATION:
      return {
        category: "High",
        estimatedValue: "€34,500",
        reasoning: "Low hours, full service history and recent major service."
      };
    case ProductType.ENHANCER:
      return {
        description: "John Deere 6150R (2018) with 1,200 hours. Excellent condition with full service history and recently fitted new tyres. Includes loader bracket and PTO. Ready for immediate fieldwork."
      };
    case ProductType.SIMILAR:
      return {
        lots: [
          {
            id: "NL-TR-00123",
            platform: "TBAuctions",
            imageUrl: "https://placehold.co/100x100?text=JD+6150R",
            brand: "John Deere",
            model: "6150R",
            usage: "1,200 hrs"
          },
          {
            id: "NL-TR-00097",
            platform: "TBAuctions",
            imageUrl: "https://placehold.co/100x100?text=JD+6120M",
            brand: "John Deere",
            model: "6120M",
            usage: "1,400 hrs"
          },
          {
            id: "NL-TR-00201",
            platform: "External platform",
            imageUrl: "https://placehold.co/100x100?text=JD+6110R",
            brand: "John Deere",
            model: "6110R",
            usage: "2,000 hrs"
          }
        ]
      };
    default:
      return { error: "Unknown product" };
  }
}

async function seedDatabase() {
  const usersList = await storage.getAllUsers();
  if (usersList.length === 0) {
    console.log("Seeding database...");
    await storage.createUser({
      username: "admin@auction.com",
      password: "admin123",
      role: UserRole.ADMIN,
      language: "en",
      allowedProducts: [ProductType.VALUATION, ProductType.ENHANCER, ProductType.SIMILAR],
    });

    await storage.createUser({
      username: "user@auction.com",
      password: "user123",
      role: UserRole.USER,
      language: "nl",
      allowedProducts: [ProductType.VALUATION, ProductType.SIMILAR],
    });
    console.log("Database seeded!");
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  setupAuth(app);
  
  // Seed DB on startup
  seedDatabase().catch(console.error);

  // Admin Routes - User Management
  app.get(api.users.list.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== UserRole.ADMIN) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.post(api.users.create.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user.role !== UserRole.ADMIN) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    try {
      const userData = api.users.create.input.parse(req.body);
      const existing = await storage.getUserByUsername(userData.username);
      if (existing) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (e) {
      res.status(400).json(e);
    }
  });

  app.patch(api.users.update.path, async (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const targetUserId = parseInt(req.params.id as string);
    
    // Allow users to update their own language/settings, but admins to update everything
    if (req.user.id !== targetUserId && req.user.role !== UserRole.ADMIN) {
        return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const updates = api.users.update.input.parse(req.body);
      
      // Prevent non-admins from changing roles or allowed products
      if (req.user.role !== UserRole.ADMIN) {
        delete updates.role;
        delete updates.allowedProducts;
      }

      const user = await storage.updateUser(targetUserId, updates);
      res.json(user);
    } catch (e) {
      res.status(400).json(e);
    }
  });

  // Interaction Routes
  app.get(api.interactions.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const interactions = await storage.getUserInteractions(req.user.id);
    res.json(interactions);
  });

  app.post(api.interactions.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const input = api.interactions.create.input.parse(req.body);
      
      // Check permission
      if (!(req.user.allowedProducts as string[])?.includes(input.productType)) {
        return res.status(403).json({ message: "Product access denied" });
      }

      const mockResponse = getMockResponse(input.productType, input);
      
      const interaction = await storage.createInteraction({
        userId: req.user.id,
        productType: input.productType,
        imageUrl: input.imageUrl,
        textInput: input.textInput,
        responseData: mockResponse,
      });

      res.status(201).json(interaction);
    } catch (e) {
      res.status(400).json(e);
    }
  });

  app.delete(api.interactions.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const interactionId = Number(req.params.id);
    if (!Number.isFinite(interactionId)) {
      return res.status(400).json({ message: "Invalid interaction id" });
    }

    const deleted = await storage.deleteUserInteraction(req.user.id, interactionId);
    if (!deleted) {
      return res.status(404).json({ message: "Interaction not found" });
    }
    res.sendStatus(204);
  });

  return httpServer;
}

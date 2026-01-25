
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const UserRole = {
  ADMIN: "admin",
  USER: "user",
} as const;

export const Language = {
  EN: "en",
  NL: "nl",
  SW: "sv", // Swedish code is usually sv
  DA: "da",
} as const;

export const ProductType = {
  VALUATION: "valuation",
  ENHANCER: "enhancer",
  SIMILAR: "similar",
} as const;

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default(UserRole.USER),
  language: text("language").notNull().default(Language.EN),
  allowedProducts: jsonb("allowed_products").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const interactions = pgTable("interactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  productType: text("product_type").notNull(),
  imageUrl: text("image_url"),
  textInput: text("text_input"),
  // Stores the product-specific output (valuation, description, or list of similar lots)
  responseData: jsonb("response_data").notNull(), 
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  interactions: many(interactions),
}));

export const interactionsRelations = relations(interactions, ({ one }) => ({
  user: one(users, {
    fields: [interactions.userId],
    references: [users.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  createdAt: true 
});

export const insertInteractionSchema = createInsertSchema(interactions).omit({ 
  id: true, 
  createdAt: true 
});

// Explicit Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Interaction = typeof interactions.$inferSelect;
export type InsertInteraction = z.infer<typeof insertInteractionSchema>;

// API Request/Response Types
export type LoginRequest = {
  username: string;
  password: string;
};

export type CreateUserRequest = InsertUser;
export type UpdateUserRequest = Partial<InsertUser>;

export type InteractionInput = {
  productType: string;
  imageUrl?: string;
  textInput?: string;
};

// Mock Data Response Types
export type ValuationResponse = {
  category: "High" | "Middle" | "Low";
  estimatedValue?: string;
  reasoning: string;
};

export type EnhancerResponse = {
  description: string;
};

export type SimilarLot = {
  id: string;
  platform: string;
  imageUrl?: string;
  brand: string;
  model: string;
  usage: string;
};

export type SimilarResponse = {
  lots: SimilarLot[];
};

export type ProductResponse = ValuationResponse | EnhancerResponse | SimilarResponse;

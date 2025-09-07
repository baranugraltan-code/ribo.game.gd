import { users, games, servers, adConfigs, type User, type InsertUser, type Game, type InsertGame, type Server, type InsertServer, type AdConfig, type InsertAdConfig, type ServerWithRelations, type GameWithServerCount } from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserAdmin(id: string, isAdmin: boolean): Promise<User | undefined>;

  // Games
  getAllGames(): Promise<GameWithServerCount[]>;
  getGame(id: string): Promise<Game | undefined>;
  createGame(game: InsertGame): Promise<Game>;
  updateGame(id: string, game: Partial<InsertGame>): Promise<Game | undefined>;
  deleteGame(id: string): Promise<boolean>;

  // Servers
  getServersByGameId(gameId: string): Promise<ServerWithRelations[]>;
  createServer(server: InsertServer): Promise<Server>;
  deleteServer(id: string, userId: string): Promise<boolean>;
  updateServerStatus(id: string, status: number): Promise<void>;

  // Ad configs
  getAdConfigs(): Promise<AdConfig[]>;
  updateAdConfig(type: string, content: string): Promise<AdConfig>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserAdmin(id: string, isAdmin: boolean): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ isAdmin })
      .where(eq(users.id, id))
      .returning();
    return updatedUser || undefined;
  }

  // Games
  async getAllGames(): Promise<GameWithServerCount[]> {
    const result = await db
      .select({
        id: games.id,
        name: games.name,
        description: games.description,
        imageUrl: games.imageUrl,
        createdAt: games.createdAt,
        serverCount: count(servers.id),
      })
      .from(games)
      .leftJoin(servers, eq(games.id, servers.gameId))
      .groupBy(games.id)
      .orderBy(desc(count(servers.id)));

    return result.map(row => ({
      ...row,
      serverCount: Number(row.serverCount),
    }));
  }

  async getGame(id: string): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game || undefined;
  }

  async createGame(game: InsertGame): Promise<Game> {
    const [newGame] = await db
      .insert(games)
      .values(game)
      .returning();
    return newGame;
  }

  async updateGame(id: string, game: Partial<InsertGame>): Promise<Game | undefined> {
    const [updatedGame] = await db
      .update(games)
      .set(game)
      .where(eq(games.id, id))
      .returning();
    return updatedGame || undefined;
  }

  async deleteGame(id: string): Promise<boolean> {
    const result = await db
      .delete(games)
      .where(eq(games.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Servers
  async getServersByGameId(gameId: string): Promise<ServerWithRelations[]> {
    const result = await db
      .select({
        server: servers,
        user: users,
        game: games,
      })
      .from(servers)
      .innerJoin(users, eq(servers.userId, users.id))
      .innerJoin(games, eq(servers.gameId, games.id))
      .where(eq(servers.gameId, gameId))
      .orderBy(desc(servers.status), desc(servers.createdAt));

    return result.map(row => ({
      ...row.server,
      user: row.user,
      game: row.game,
    }));
  }

  async createServer(server: InsertServer): Promise<Server> {
    const [newServer] = await db
      .insert(servers)
      .values(server)
      .returning();
    return newServer;
  }

  async deleteServer(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(servers)
      .where(sql`${servers.id} = ${id} AND ${servers.userId} = ${userId}`);
    return (result.rowCount || 0) > 0;
  }

  async updateServerStatus(id: string, status: number): Promise<void> {
    await db
      .update(servers)
      .set({ 
        status, 
        lastChecked: sql`now()` 
      })
      .where(eq(servers.id, id));
  }

  // Ad configs
  async getAdConfigs(): Promise<AdConfig[]> {
    return await db.select().from(adConfigs).where(eq(adConfigs.isActive, true));
  }

  async updateAdConfig(type: string, content: string): Promise<AdConfig> {
    const [existing] = await db.select().from(adConfigs).where(eq(adConfigs.type, type));
    
    if (existing) {
      const [updated] = await db
        .update(adConfigs)
        .set({ content, updatedAt: sql`now()` })
        .where(eq(adConfigs.type, type))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(adConfigs)
        .values({ type, content })
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();

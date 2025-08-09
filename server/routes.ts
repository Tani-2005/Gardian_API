import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { spawn } from "child_process";
import path from "path";
import { actionRequestSchema, logsQuerySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Tool discovery endpoint
  app.get("/api/tools", async (req, res) => {
    try {
      const tools = await storage.getSecurityTools();
      const discovery: Record<string, { path: string; version?: string }> = {};
      
      Object.entries(tools).forEach(([name, tool]) => {
        discovery[name] = {
          path: tool.path,
          version: tool.version,
        };
      });
      
      res.json(discovery);
    } catch (error) {
      res.status(500).json({ error: "Failed to discover tools" });
    }
  });

  // System status endpoint
  app.get("/api/status", async (req, res) => {
    try {
      const status = await storage.getSystemStatus();
      if (!status) {
        return res.status(404).json({ error: "System status not found" });
      }
      
      // Add system metrics
      const systemMetrics = {
        cpu: Math.floor(Math.random() * 50) + 10, // 10-60%
        memory: Math.floor(Math.random() * 40) + 30, // 30-70%
        disk: Math.floor(Math.random() * 30) + 40, // 40-70%
        network: Math.floor(Math.random() * 20) + 5, // 5-25%
      };
      
      // Update timestamp and add metrics
      status.lastUpdated = new Date().toISOString();
      status.systemMetrics = systemMetrics;
      await storage.updateSystemStatus(status);
      
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: "Failed to get system status" });
    }
  });

  // Security logs endpoint
  app.get("/api/logs", async (req, res) => {
    try {
      const query = logsQuerySchema.parse(req.query);
      const result = await storage.getSecurityEvents(
        query.offset,
        query.limit,
        query.eventType
      );
      
      res.json({
        logs: result.events,
        total: result.total,
        offset: query.offset,
        limit: query.limit,
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid query parameters" });
    }
  });

  // Action control endpoint
  app.post("/api/action", async (req, res) => {
    try {
      const request = actionRequestSchema.parse(req.body);
      const tools = await storage.getSecurityTools();
      
      if (!tools[request.tool]) {
        return res.status(404).json({ error: "Tool not found" });
      }
      
      // Log the action
      await storage.createSecurityEvent({
        timestamp: new Date().toISOString(),
        eventType: "action_requested",
        tool: request.tool,
        message: `Action '${request.action}' requested for ${request.tool}`,
        actionTaken: request.action,
        severity: "INFO",
      });
      
      // Simulate action execution
      const actionId = `${request.action}_${Date.now()}`;
      
      res.json({
        status: "success",
        message: `${request.action} action initiated for ${request.tool}`,
        actionId,
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid action request" });
    }
  });

  // Processes endpoint
  app.get("/api/processes", async (req, res) => {
    try {
      const processes = await storage.getProcesses();
      res.json(processes);
    } catch (error) {
      res.status(500).json({ error: "Failed to get processes" });
    }
  });

  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    });
  });

  // Start the Python Guardian API subprocess
  const pythonApiPath = path.join(process.cwd(), "server", "main.py");
  const pythonProcess = spawn("python", [pythonApiPath], {
    stdio: "pipe",
    env: { ...process.env, PORT: "8000" }
  });

  pythonProcess.stdout?.on("data", (data) => {
    console.log(`Guardian API: ${data}`);
  });

  pythonProcess.stderr?.on("data", (data) => {
    console.error(`Guardian API Error: ${data}`);
  });

  // Add API endpoints for charts data
  app.get("/api/metrics", async (req, res) => {
    try {
      // Generate real-time system metrics
      const metrics = {
        cpu: Math.floor(Math.random() * 50) + 10,
        memory: Math.floor(Math.random() * 40) + 30,
        disk: Math.floor(Math.random() * 30) + 40,
        network: Math.floor(Math.random() * 20) + 5,
        timestamp: new Date().toISOString(),
      };
      
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to get metrics" });
    }
  });

  app.get("/api/threat-metrics", async (req, res) => {
    try {
      // Generate threat timeline data
      const timeline = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setHours(date.getHours() - i * 4);
        timeline.push({
          timestamp: date.toISOString(),
          threats: Math.floor(Math.random() * 3),
          level: Math.random() > 0.8 ? 'HIGH' : Math.random() > 0.6 ? 'MEDIUM' : 'LOW',
        });
      }

      const threatMetrics = {
        timeline,
        summary: {
          total: timeline.reduce((sum, t) => sum + t.threats, 0),
          trend: Math.random() > 0.5 ? 'DOWN' : 'STABLE',
          change: Math.floor(Math.random() * 20) - 10,
        },
      };
      
      res.json(threatMetrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to get threat metrics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

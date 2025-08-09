import { z } from "zod";

// Security Tool schemas
export const securityToolSchema = z.object({
  name: z.string(),
  path: z.string(),
  version: z.string().optional(),
  installed: z.boolean(),
  running: z.boolean(),
  status: z.enum(['ACTIVE', 'STOPPED', 'WARNING', 'ERROR']),
  lastCheck: z.string(),
  pid: z.number().optional(),
});

export const toolDiscoverySchema = z.record(z.string(), z.object({
  path: z.string(),
  version: z.string().optional(),
}));

// Process monitoring schemas
export const processSchema = z.object({
  pid: z.number(),
  name: z.string(),
  cpu: z.number(),
  memory: z.number(),
  status: z.string(),
});

// Security event schemas
export const securityEventSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  eventType: z.string(),
  tool: z.string(),
  message: z.string(),
  actionTaken: z.string().optional(),
  severity: z.enum(['INFO', 'WARNING', 'ERROR', 'CRITICAL']),
  metadata: z.record(z.any()).optional(),
});

// System status schemas
export const systemStatusSchema = z.object({
  tools: z.record(z.string(), securityToolSchema),
  threats: z.object({
    malware: z.number(),
    suspicious: z.number(),
    quarantined: z.number(),
  }),
  systemHealth: z.object({
    score: z.number(),
    status: z.string(),
  }),
  systemMetrics: z.object({
    cpu: z.number(),
    memory: z.number(),
    disk: z.number(),
    network: z.number(),
  }).optional(),
  lastUpdated: z.string(),
});

// API request schemas
export const actionRequestSchema = z.object({
  tool: z.string(),
  action: z.enum(['start', 'stop', 'scan', 'update']),
});

export const logsQuerySchema = z.object({
  eventType: z.string().optional(),
  limit: z.number().default(10),
  offset: z.number().default(0),
});

// Charts data schemas
export const chartDataSchema = z.object({
  labels: z.array(z.string()),
  datasets: z.array(z.object({
    label: z.string(),
    data: z.array(z.number()),
    backgroundColor: z.union([z.string(), z.array(z.string())]).optional(),
    borderColor: z.string().optional(),
    fill: z.boolean().optional(),
  })),
});

export const threatMetricsSchema = z.object({
  timeline: z.array(z.object({
    timestamp: z.string(),
    threats: z.number(),
    level: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  })),
  summary: z.object({
    total: z.number(),
    trend: z.enum(['UP', 'DOWN', 'STABLE']),
    change: z.number(),
  }),
});

// System metrics for charts
export const systemMetricsSchema = z.object({
  cpu: z.number(),
  memory: z.number(),
  disk: z.number(),
  network: z.number(),
});

// Export types
export type SecurityTool = z.infer<typeof securityToolSchema>;
export type ToolDiscovery = z.infer<typeof toolDiscoverySchema>;
export type Process = z.infer<typeof processSchema>;
export type SecurityEvent = z.infer<typeof securityEventSchema>;
export type SystemStatus = z.infer<typeof systemStatusSchema>;
export type ActionRequest = z.infer<typeof actionRequestSchema>;
export type LogsQuery = z.infer<typeof logsQuerySchema>;
export type ChartData = z.infer<typeof chartDataSchema>;
export type ThreatMetrics = z.infer<typeof threatMetricsSchema>;
export type SystemMetrics = z.infer<typeof systemMetricsSchema>;

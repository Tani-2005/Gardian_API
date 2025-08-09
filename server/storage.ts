import type { SecurityEvent, SecurityTool, Process, SystemStatus } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Security Events
  createSecurityEvent(event: Omit<SecurityEvent, 'id'>): Promise<SecurityEvent>;
  getSecurityEvents(offset?: number, limit?: number, eventType?: string): Promise<{ events: SecurityEvent[]; total: number }>;
  
  // Security Tools
  updateSecurityTool(name: string, tool: SecurityTool): Promise<SecurityTool>;
  getSecurityTools(): Promise<Record<string, SecurityTool>>;
  
  // Processes
  updateProcesses(processes: Process[]): Promise<Process[]>;
  getProcesses(): Promise<Process[]>;
  
  // System Status
  updateSystemStatus(status: SystemStatus): Promise<SystemStatus>;
  getSystemStatus(): Promise<SystemStatus | undefined>;
}

export class MemStorage implements IStorage {
  private securityEvents: SecurityEvent[] = [];
  private securityTools: Record<string, SecurityTool> = {};
  private processes: Process[] = [];
  private systemStatus: SystemStatus | undefined;

  constructor() {
    // Initialize with some default security tools
    this.securityTools = {
      "ClamWin": {
        name: "ClamWin",
        path: "C:\\Program Files\\ClamWin\\bin\\clamscan.exe",
        version: "0.103.6",
        installed: true,
        running: true,
        status: "ACTIVE",
        lastCheck: new Date().toISOString(),
        pid: 1234,
      },
      "Wireshark": {
        name: "Wireshark",
        path: "/usr/bin/wireshark",
        version: "4.2.0",
        installed: true,
        running: false,
        status: "STOPPED",
        lastCheck: new Date().toISOString(),
      },
      "Windows Firewall": {
        name: "Windows Firewall",
        path: "System Service",
        version: "10.0.22631",
        installed: true,
        running: true,
        status: "ACTIVE",
        lastCheck: new Date().toISOString(),
        pid: 5678,
      },
    };

    // Initialize system status
    this.systemStatus = {
      tools: this.securityTools,
      threats: {
        malware: 0,
        suspicious: 3,
        quarantined: 12,
      },
      systemHealth: {
        score: 98,
        status: "Excellent",
      },
      lastUpdated: new Date().toISOString(),
    };
  }

  async createSecurityEvent(event: Omit<SecurityEvent, 'id'>): Promise<SecurityEvent> {
    const newEvent: SecurityEvent = {
      ...event,
      id: randomUUID(),
    };
    this.securityEvents.unshift(newEvent);
    return newEvent;
  }

  async getSecurityEvents(offset = 0, limit = 10, eventType?: string): Promise<{ events: SecurityEvent[]; total: number }> {
    let filteredEvents = this.securityEvents;
    
    if (eventType) {
      filteredEvents = this.securityEvents.filter(event => event.eventType === eventType);
    }
    
    const events = filteredEvents.slice(offset, offset + limit);
    return { events, total: filteredEvents.length };
  }

  async updateSecurityTool(name: string, tool: SecurityTool): Promise<SecurityTool> {
    this.securityTools[name] = tool;
    return tool;
  }

  async getSecurityTools(): Promise<Record<string, SecurityTool>> {
    return this.securityTools;
  }

  async updateProcesses(processes: Process[]): Promise<Process[]> {
    this.processes = processes;
    return processes;
  }

  async getProcesses(): Promise<Process[]> {
    return this.processes;
  }

  async updateSystemStatus(status: SystemStatus): Promise<SystemStatus> {
    this.systemStatus = status;
    return status;
  }

  async getSystemStatus(): Promise<SystemStatus | undefined> {
    return this.systemStatus;
  }
}

export const storage = new MemStorage();

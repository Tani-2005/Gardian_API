import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Activity, 
  Bug, 
  Heart, 
  Search, 
  Download, 
  FolderSync, 
  Play, 
  Square, 
  Settings,
  FileText,
  Code,
  ExternalLink,
  Book,
  Eye,
  Bolt,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Clock
} from "lucide-react";
import ThreatChart from "./charts/ThreatChart";
import ToolStatusChart from "./charts/ToolStatusChart";
import SystemMetricsChart from "./charts/SystemMetricsChart";
import type { SystemStatus, SecurityEvent, ActionRequest } from "@shared/schema";

export default function Guardian() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleString());
  const queryClient = useQueryClient();

  // Queries
  const { data: systemStatus, isLoading: statusLoading } = useQuery<SystemStatus>({
    queryKey: ["/api/status"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: toolsData } = useQuery({
    queryKey: ["/api/tools"],
  });

  const { data: logsData } = useQuery<{logs: SecurityEvent[], total: number}>({
    queryKey: ["/api/logs"],
  });

  const { data: processesData } = useQuery<{processes: any[]}>({
    queryKey: ["/api/processes"],
  });

  // Mutations
  const actionMutation = useMutation({
    mutationFn: async (request: ActionRequest) => {
      const response = await apiRequest("POST", "/api/action", request);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    },
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/status"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/tools"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/logs"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/processes"] }),
      ]);
    },
    onSuccess: () => {
      setLastUpdated(new Date().toLocaleString());
    },
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated(new Date().toLocaleString());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToolAction = (tool: string, action: 'start' | 'stop' | 'scan' | 'update') => {
    actionMutation.mutate({ tool, action });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-guardian-success text-white">ACTIVE</Badge>;
      case "STOPPED":
        return <Badge className="bg-gray-600 text-white">STOPPED</Badge>;
      case "WARNING":
        return <Badge className="bg-guardian-warning text-white">WARNING</Badge>;
      default:
        return <Badge className="bg-gray-600 text-white">{status}</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return <Badge className="bg-guardian-danger text-white">CRITICAL</Badge>;
      case "WARNING":
        return <Badge className="bg-guardian-warning text-white">WARNING</Badge>;
      case "INFO":
        return <Badge className="bg-guardian-success text-white">INFO</Badge>;
      default:
        return <Badge className="bg-gray-600 text-white">{severity}</Badge>;
    }
  };

  const formatJsonLog = (log: SecurityEvent) => {
    const jsonData = {
      timestamp: log.timestamp,
      event_type: log.eventType,
      tool: log.tool,
      message: log.message,
      action_taken: log.actionTaken,
      ...log.metadata
    };

    return JSON.stringify(jsonData, null, 2)
      .replace(/"([^"]+)":/g, '<span class="json-key">"$1"</span>:')
      .replace(/: "([^"]+)"/g, ': <span class="json-string">"$1"</span>')
      .replace(/: (\d+)/g, ': <span class="json-number">$1</span>');
  };

  const tabTitles: Record<string, string> = {
    dashboard: "Security Dashboard",
    tools: "Tool Discovery",
    monitoring: "Real-time Monitor",
    logs: "Security Logs",
    api: "API Documentation"
  };

  return (
    <div className="flex h-screen overflow-hidden bg-guardian-dark text-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-guardian-slate shadow-lg">
        <div className="p-6 border-b border-guardian-surface">
          <div className="flex items-center space-x-3">
            <div className="bg-guardian-blue p-2 rounded-lg">
              <Shield className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Guardian</h1>
              <p className="text-sm text-gray-400">Security Monitor</p>
            </div>
          </div>
        </div>
        
        <nav className="mt-6 px-4">
          <div className="space-y-2">
            <Button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full justify-start ${activeTab === "dashboard" ? "bg-guardian-blue text-white" : "bg-guardian-surface text-gray-300 hover:bg-guardian-blue"}`}
            >
              <BarChart3 className="mr-3 h-4 w-4" />
              Dashboard
            </Button>
            <Button
              onClick={() => setActiveTab("tools")}
              className={`w-full justify-start ${activeTab === "tools" ? "bg-guardian-blue text-white" : "bg-guardian-surface text-gray-300 hover:bg-guardian-blue"}`}
            >
              <Bolt className="mr-3 h-4 w-4" />
              Tool Discovery
            </Button>
            <Button
              onClick={() => setActiveTab("monitoring")}
              className={`w-full justify-start ${activeTab === "monitoring" ? "bg-guardian-blue text-white" : "bg-guardian-surface text-gray-300 hover:bg-guardian-blue"}`}
            >
              <Eye className="mr-3 h-4 w-4" />
              Real-time Monitor
            </Button>
            <Button
              onClick={() => setActiveTab("logs")}
              className={`w-full justify-start ${activeTab === "logs" ? "bg-guardian-blue text-white" : "bg-guardian-surface text-gray-300 hover:bg-guardian-blue"}`}
            >
              <FileText className="mr-3 h-4 w-4" />
              Security Logs
            </Button>
            <Button
              onClick={() => setActiveTab("api")}
              className={`w-full justify-start ${activeTab === "api" ? "bg-guardian-blue text-white" : "bg-guardian-surface text-gray-300 hover:bg-guardian-blue"}`}
            >
              <Code className="mr-3 h-4 w-4" />
              API Docs
            </Button>
          </div>
        </nav>
        
        <div className="absolute bottom-6 left-4 right-4">
          <Card className="bg-guardian-surface border-guardian-surface">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">System Status</span>
                <div className="w-3 h-3 bg-guardian-success rounded-full animate-pulse"></div>
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <div>API: <span className="text-guardian-success">Online</span></div>
                <div>Bolt: <span className="text-guardian-success">{systemStatus ? Object.keys(systemStatus.tools).length : 0} Active</span></div>
                <div>Threats: <span className="text-guardian-success">{systemStatus?.threats.malware || 0} Detected</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden h-screen">
        {/* Header */}
        <header className="bg-guardian-slate border-b border-guardian-surface px-6 py-3 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">{tabTitles[activeTab]}</h2>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-400">
                <span>Last Updated: </span>
                <span className="text-white">{lastUpdated}</span>
              </div>
              <Button 
                onClick={() => refreshMutation.mutate()}
                disabled={refreshMutation.isPending}
                className="bg-guardian-blue hover:bg-blue-600"
                size="sm"
              >
                <FolderSync className={`mr-2 h-4 w-4 ${refreshMutation.isPending ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </header>

        {/* Tab Content */}
        <main className="flex-1 overflow-y-auto p-4 min-h-0">
          {/* Dashboard Tab */}
          {activeTab === "dashboard" && (
            <div className="space-y-4 h-full">
              {/* Security Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-guardian-slate border-guardian-slate">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Security Bolt</p>
                        <p className="text-3xl font-bold text-white">{systemStatus ? Object.keys(systemStatus.tools).length : 0}</p>
                        <p className="text-guardian-success text-sm mt-1">All Active</p>
                      </div>
                      <div className="bg-guardian-blue p-3 rounded-lg">
                        <Shield className="text-white h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-guardian-slate border-guardian-slate">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Threats Detected</p>
                        <p className="text-3xl font-bold text-white">{systemStatus?.threats.malware || 0}</p>
                        <p className="text-guardian-success text-sm mt-1">System Clean</p>
                      </div>
                      <div className="bg-guardian-success p-3 rounded-lg">
                        <Bug className="text-white h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-guardian-slate border-guardian-slate">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">Security Events</p>
                        <p className="text-3xl font-bold text-white">{logsData?.total || 0}</p>
                        <p className="text-gray-400 text-sm mt-1">Last 24h</p>
                      </div>
                      <div className="bg-guardian-warning p-3 rounded-lg">
                        <AlertCircle className="text-white h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-guardian-slate border-guardian-slate">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm">System Health</p>
                        <p className="text-3xl font-bold text-guardian-success">{systemStatus?.systemHealth.score || 0}%</p>
                        <p className="text-guardian-success text-sm mt-1">{systemStatus?.systemHealth.status || "Unknown"}</p>
                      </div>
                      <div className="bg-guardian-success p-3 rounded-lg">
                        <Heart className="text-white h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-48">
                <Card className="bg-guardian-slate border-guardian-slate h-full">
                  <CardContent className="p-3 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold text-white">Threat Level Trends</h3>
                      <Button variant="ghost" size="sm">
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="flex-1 min-h-0">
                      <ThreatChart />
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-guardian-slate border-guardian-slate h-full">
                  <CardContent className="p-3 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold text-white">Security Tool Status</h3>
                      <Button variant="ghost" size="sm">
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="flex-1 min-h-0">
                      <ToolStatusChart tools={systemStatus?.tools} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card className="bg-guardian-slate border-guardian-slate flex-1 min-h-0">
                <CardContent className="p-3 h-full flex flex-col">
                  <h3 className="text-sm font-semibold text-white mb-3">Recent Security Events</h3>
                  <div className="space-y-2 overflow-y-auto flex-1">
                    {logsData?.logs.slice(0, 3).map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-2 bg-guardian-surface rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-guardian-success rounded-full"></div>
                          <div>
                            <p className="text-white font-medium text-sm">{event.message}</p>
                            <p className="text-gray-400 text-xs">{new Date(event.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                        {getSeverityBadge(event.severity)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Tool Discovery Tab */}
          {activeTab === "tools" && (
            <div className="space-y-6">
              <Card className="bg-guardian-slate border-guardian-slate">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Security Tool Discovery</h3>
                    <Button className="bg-guardian-blue hover:bg-blue-600">
                      <Search className="mr-2 h-4 w-4" />
                      Scan System
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {systemStatus && Object.entries(systemStatus.tools).map(([name, tool]) => (
                      <Card key={name} className="bg-guardian-surface border-guardian-surface">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <Shield className="text-guardian-blue h-5 w-5" />
                              <h4 className="font-medium text-white">{name}</h4>
                            </div>
                            {getStatusBadge(tool.status)}
                          </div>
                          <div className="text-sm text-gray-400 space-y-1">
                            <div><span className="text-gray-300">Path:</span> <code className="text-xs bg-gray-800 px-1 rounded">{tool.path}</code></div>
                            <div><span className="text-gray-300">Version:</span> <span>{tool.version}</span></div>
                            <div><span className="text-gray-300">Last Check:</span> <span>{new Date(tool.lastCheck).toLocaleString()}</span></div>
                          </div>
                          <div className="mt-3 flex space-x-2">
                            <Button 
                              size="sm" 
                              className="bg-guardian-blue hover:bg-blue-600"
                              onClick={() => handleToolAction(name, "start")}
                              disabled={actionMutation.isPending}
                            >
                              <Play className="h-3 w-3 mr-1" />
                              Start
                            </Button>
                            <Button 
                              size="sm" 
                              className="bg-guardian-warning hover:bg-yellow-600"
                              onClick={() => handleToolAction(name, "scan")}
                              disabled={actionMutation.isPending}
                            >
                              <Search className="h-3 w-3 mr-1" />
                              Scan
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Real-time Monitoring Tab */}
          {activeTab === "monitoring" && (
            <div className="space-y-4 h-full flex flex-col">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-64">
                <Card className="bg-guardian-slate border-guardian-slate h-full">
                  <CardContent className="p-3 h-full flex flex-col">
                    <h3 className="text-sm font-semibold text-white mb-3">Process Monitor</h3>
                    <div className="space-y-2 overflow-y-auto flex-1">
                      {processesData?.processes?.map((process) => (
                        <div key={process.pid} className="flex items-center justify-between p-2 bg-guardian-surface rounded-lg">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-guardian-success rounded-full animate-pulse"></div>
                            <div>
                              <p className="text-white font-medium text-sm">{process.name}</p>
                              <p className="text-gray-400 text-xs">PID: {process.pid}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-400 text-xs">CPU: {process.cpu}%</p>
                            <p className="text-gray-400 text-xs">RAM: {process.memory}MB</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-guardian-slate border-guardian-slate h-full">
                  <CardContent className="p-3 h-full flex flex-col">
                    <h3 className="text-sm font-semibold text-white mb-3">System Metrics</h3>
                    <div className="flex-1 min-h-0">
                      <SystemMetricsChart />
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="bg-guardian-slate border-guardian-slate flex-1 min-h-0">
                <CardContent className="p-3 h-full flex flex-col">
                  <h3 className="text-sm font-semibold text-white mb-3">Threat Detection Status</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                    <Card className="bg-guardian-surface border-guardian-surface text-center h-full">
                      <CardContent className="p-3 h-full flex flex-col justify-center">
                        <div className="text-xl font-bold text-guardian-success">{systemStatus?.threats.malware || 0}</div>
                        <div className="text-gray-400 text-xs">Malware Detected</div>
                      </CardContent>
                    </Card>
                    <Card className="bg-guardian-surface border-guardian-surface text-center h-full">
                      <CardContent className="p-3 h-full flex flex-col justify-center">
                        <div className="text-xl font-bold text-guardian-warning">{systemStatus?.threats.suspicious || 0}</div>
                        <div className="text-gray-400 text-xs">Suspicious Activity</div>
                      </CardContent>
                    </Card>
                    <Card className="bg-guardian-surface border-guardian-surface text-center h-full">
                      <CardContent className="p-3 h-full flex flex-col justify-center">
                        <div className="text-xl font-bold text-guardian-success">{systemStatus?.threats.quarantined || 0}</div>
                        <div className="text-gray-400 text-xs">Quarantined Items</div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Security Logs Tab */}
          {activeTab === "logs" && (
            <Card className="bg-guardian-slate border-guardian-slate">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white">Security Event Logs</h3>
                  <div className="flex space-x-2">
                    <Select>
                      <SelectTrigger className="w-32 bg-guardian-surface border-gray-600 text-white">
                        <SelectValue placeholder="All Events" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Events</SelectItem>
                        <SelectItem value="security">Security</SelectItem>
                        <SelectItem value="warning">Warning</SelectItem>
                        <SelectItem value="error">Error</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button className="bg-guardian-blue hover:bg-blue-600">
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {logsData?.logs.map((entry) => (
                    <Card key={entry.id} className="bg-guardian-surface border-guardian-surface">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            {getSeverityBadge(entry.severity)}
                            <span className="text-gray-400 text-sm">{new Date(entry.timestamp).toLocaleString()}</span>
                          </div>
                          <span className="text-gray-400 text-sm">{entry.tool}</span>
                        </div>
                        <p className="text-white mb-2">{entry.message}</p>
                        <div className="text-xs text-gray-400 font-mono bg-gray-800 p-2 rounded">
                          <div className="text-guardian-success mb-2">JSON Event Data:</div>
                          <pre dangerouslySetInnerHTML={{ __html: formatJsonLog(entry) }} />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-guardian-surface">
                  <div className="text-sm text-gray-400">
                    Showing 1-{logsData?.logs.length || 0} of {logsData?.total || 0} entries
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" disabled>Previous</Button>
                    <Button className="bg-guardian-blue hover:bg-blue-600" size="sm">Next</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* API Documentation Tab */}
          {activeTab === "api" && (
            <div className="space-y-6">
              <Card className="bg-guardian-slate border-guardian-slate">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="bg-guardian-blue p-2 rounded">
                      <Code className="text-white h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Guardian Security API</h3>
                      <p className="text-gray-400 text-sm">RESTful API for system security monitoring and control</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-guardian-success rounded-full animate-pulse"></div>
                      <span className="text-guardian-success text-sm">API Online</span>
                    </div>
                    <div className="text-gray-400 text-sm">Base URL: {window.location.origin}</div>
                    <div className="text-gray-400 text-sm">Version: 1.0.0</div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <Card className="bg-guardian-slate border-guardian-slate">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-white mb-4">
                        <Badge className="bg-green-600 mr-2">GET</Badge>
                        /api/tools
                      </h4>
                      <p className="text-gray-400 text-sm mb-4">Discover installed security tools on the system</p>
                      <div className="text-xs text-gray-400 font-mono bg-gray-800 p-3 rounded">
                        <div className="text-guardian-success mb-2">Response Example:</div>
                        <pre><code>{`{
  "ClamWin": {
    "path": "C:\\\\Program Files\\\\ClamWin\\\\bin\\\\clamscan.exe",
    "version": "0.103.6"
  },
  "Wireshark": {
    "path": "/usr/bin/wireshark",
    "version": "4.2.0"
  }
}`}</code></pre>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-guardian-slate border-guardian-slate">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-white mb-4">
                        <Badge className="bg-green-600 mr-2">GET</Badge>
                        /api/status
                      </h4>
                      <p className="text-gray-400 text-sm mb-4">Get real-time security status for all tools</p>
                      <div className="text-xs text-gray-400 font-mono bg-gray-800 p-3 rounded">
                        <div className="text-guardian-success mb-2">Response Example:</div>
                        <pre><code>{`{
  "tools": {
    "ClamWin": {
      "installed": true,
      "running": true,
      "security_level": "high"
    }
  },
  "timestamp": "2024-01-15T14:23:45Z"
}`}</code></pre>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="space-y-6">
                  <Card className="bg-guardian-slate border-guardian-slate">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-white mb-4">
                        <Badge className="bg-green-600 mr-2">GET</Badge>
                        /api/logs
                      </h4>
                      <p className="text-gray-400 text-sm mb-4">Retrieve paginated security event logs</p>
                      <div className="text-xs text-gray-400 mb-3">
                        <div className="text-guardian-warning">Query Parameters:</div>
                        <div className="ml-2 space-y-1 mt-2">
                          <div><code>event_type</code> - Filter by event type</div>
                          <div><code>limit</code> - Number of entries (default: 10)</div>
                          <div><code>offset</code> - Pagination offset</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-guardian-slate border-guardian-slate">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-white mb-4">
                        <Badge className="bg-blue-600 mr-2">POST</Badge>
                        /api/action
                      </h4>
                      <p className="text-gray-400 text-sm mb-4">Execute actions on security tools</p>
                      <div className="text-xs text-gray-400 font-mono bg-gray-800 p-3 rounded">
                        <div className="text-guardian-warning mb-2">Request Body:</div>
                        <pre><code>{`{
  "tool": "ClamWin",
  "action": "scan"
}`}</code></pre>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
              
              <Card className="bg-guardian-slate border-guardian-slate">
                <CardContent className="p-6">
                  <h4 className="font-semibold text-white mb-4">Interactive API Testing</h4>
                  <div className="flex items-center space-x-4">
                    <Button className="bg-guardian-blue hover:bg-blue-600">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Open Swagger UI
                    </Button>
                    <Button variant="outline" className="bg-guardian-surface hover:bg-gray-600 border-guardian-surface">
                      <Book className="mr-2 h-4 w-4" />
                      Open ReDoc
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

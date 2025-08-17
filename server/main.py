from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from datetime import datetime
from typing import Dict, List, Optional
from pydantic import BaseModel
import monitors
import tools
import logger
import json
import sys
from threat_monitor import threat_monitor

# Initialize FastAPI app
app = FastAPI(
    title="Guardian Security Monitoring API",
    description="A RESTful API for comprehensive system security monitoring and control",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class ActionRequest(BaseModel):
    tool: str
    action: str

class ToolStatus(BaseModel):
    installed: bool
    running: bool
    security_level: str
    action_taken: Optional[str] = None

# Global state
discovered_tools = {}
threat_detected = False

def send_notification(notification_data):
    """Send threat notification via stdout for Node.js to pick up"""
    try:
        print(f"THREAT_NOTIFICATION:{json.dumps(notification_data)}", flush=True)
    except Exception as e:
        logger.log_event("error", "Guardian API", f"Failed to send notification: {e}", "notification")

@app.on_event("startup")
async def startup_event():
    """Initialize the Guardian system on startup"""
    global discovered_tools
    logger.log_event("system", "Guardian API", "Guardian Security API started", "startup")
    discovered_tools = tools.discover_tools()
    
    # Register notification callback and start threat monitoring
    threat_monitor.add_notification_callback(send_notification)
    threat_monitor.start_monitoring()
    
    print("Guardian API: Threat monitoring started", flush=True)

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "name": "Guardian Security Monitoring API",
        "version": "1.0.0",
        "status": "operational",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/tools")
async def get_tools():
    """Discover and return installed security tools"""
    try:
        tools_data = tools.discover_tools()
        logger.log_event("discovery", "Guardian API", f"Tool discovery completed - {len(tools_data)} tools found", "scan")
        return tools_data
    except Exception as e:
        logger.log_event("error", "Guardian API", f"Tool discovery failed: {str(e)}", "error")
        raise HTTPException(status_code=500, detail="Tool discovery failed")

@app.get("/api/status")
async def get_status():
    """Get real-time security status for all tools"""
    try:
        global threat_detected
        status_data = monitors.get_all_status(threat_detected)
        logger.log_event("monitoring", "Guardian API", "Status check completed", "monitor")
        return status_data
    except Exception as e:
        logger.log_event("error", "Guardian API", f"Status check failed: {str(e)}", "error")
        raise HTTPException(status_code=500, detail="Status check failed")

@app.get("/api/logs")
async def get_logs(event_type: Optional[str] = None, limit: int = 10, offset: int = 0):
    """Retrieve paginated security event logs"""
    try:
        logs_data = logger.get_logs(event_type, limit, offset)
        return logs_data
    except Exception as e:
        logger.log_event("error", "Guardian API", f"Log retrieval failed: {str(e)}", "error")
        raise HTTPException(status_code=500, detail="Log retrieval failed")

@app.post("/api/action")
async def execute_action(request: ActionRequest):
    """Execute actions on security tools"""
    try:
        global discovered_tools
        
        if request.tool not in discovered_tools:
            raise HTTPException(status_code=404, detail="Tool not found")
        
        # Log the action request
        logger.log_event("action", request.tool, f"Action '{request.action}' requested", request.action)
        
        # Execute the action (simplified for demo)
        result = monitors.execute_tool_action(request.tool, request.action)
        
        return {
            "status": "success",
            "message": f"Action '{request.action}' executed for {request.tool}",
            "result": result
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.log_event("error", "Guardian API", f"Action execution failed: {str(e)}", "error")
        raise HTTPException(status_code=500, detail="Action execution failed")

@app.get("/api/processes")
async def get_processes():
    """Get current security-related processes"""
    try:
        processes = monitors.get_security_processes()
        return {"processes": processes}
    except Exception as e:
        logger.log_event("error", "Guardian API", f"Process monitoring failed: {str(e)}", "error")
        raise HTTPException(status_code=500, detail="Process monitoring failed")

@app.post("/api/simulate-threat")
async def simulate_threat():
    """Simulate a security threat for testing"""
    global threat_detected
    threat_detected = True
    logger.log_event("threat", "Guardian API", "Threat simulation activated", "simulate")
    return {"status": "threat_simulated", "message": "Threat detection simulation activated"}

@app.post("/api/clear-threat")
async def clear_threat():
    """Clear the simulated threat"""
    global threat_detected
    threat_detected = False
    logger.log_event("security", "Guardian API", "Threat simulation cleared", "clear")
    return {"status": "threat_cleared", "message": "Threat simulation cleared"}

@app.get("/api/test_notification")
async def test_notification():
    """Test endpoint to trigger a sample threat notification"""
    test_notification = {
        'id': f"test_{int(datetime.now().timestamp() * 1000)}",
        'timestamp': datetime.now().isoformat(),
        'tool': 'Guardian Test System',
        'severity': 'high',
        'type': 'test_threat',
        'threat_type': 'virus',
        'title': 'Test Alert: Sample Virus Detected',
        'message': 'This is a test notification to verify the threat detection system is working properly.',
        'file_path': 'C:\\Users\\Test\\Downloads\\test_file.exe',
        'threat_name': 'Test.Virus.Sample',
        'action_required': 'review',
        'notification_type': 'security_alert'
    }
    
    send_notification(test_notification)
    return {"message": "Test notification sent", "success": True}

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

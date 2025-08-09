import json
import logging
import os
from datetime import datetime
from typing import Dict, List, Any, Optional

# Configure logging
LOG_FILE = "security_events.log"

# Create custom JSON formatter
class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_entry = {
            "timestamp": datetime.fromtimestamp(record.created).isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
        }
        
        # Add custom attributes if they exist
        if hasattr(record, 'event_type'):
            log_entry["event_type"] = record.event_type
        if hasattr(record, 'tool'):
            log_entry["tool"] = record.tool
        if hasattr(record, 'action_taken'):
            log_entry["action_taken"] = record.action_taken
        if hasattr(record, 'metadata'):
            log_entry["metadata"] = record.metadata
            
        return json.dumps(log_entry)

# Set up logger
logger = logging.getLogger("guardian_security")
logger.setLevel(logging.INFO)

# File handler
file_handler = logging.FileHandler(LOG_FILE, mode='a')
file_handler.setFormatter(JSONFormatter())
logger.addHandler(file_handler)

# Console handler for development
console_handler = logging.StreamHandler()
console_handler.setFormatter(logging.Formatter('%(asctime)s - %(levelname)s - %(message)s'))
logger.addHandler(console_handler)

def log_event(event_type: str, tool: str, message: str, action_taken: str = "", metadata: Dict[str, Any] = None):
    """
    Log a security event with structured data
    """
    extra = {
        'event_type': event_type,
        'tool': tool,
        'action_taken': action_taken,
        'metadata': metadata or {}
    }
    
    logger.info(message, extra=extra)

def get_logs(event_type: Optional[str] = None, limit: int = 10, offset: int = 0) -> Dict[str, Any]:
    """
    Retrieve logs from the security events file
    """
    logs = []
    total_count = 0
    
    try:
        if os.path.exists(LOG_FILE):
            with open(LOG_FILE, 'r') as f:
                all_logs = []
                for line in f:
                    try:
                        log_entry = json.loads(line.strip())
                        all_logs.append(log_entry)
                    except json.JSONDecodeError:
                        continue
                
                # Filter by event type if specified
                if event_type:
                    filtered_logs = [log for log in all_logs if log.get('event_type') == event_type]
                else:
                    filtered_logs = all_logs
                
                total_count = len(filtered_logs)
                
                # Apply pagination
                logs = filtered_logs[offset:offset + limit]
                
                # Convert to expected format
                formatted_logs = []
                for log in logs:
                    formatted_logs.append({
                        "id": f"log_{hash(str(log))}",
                        "timestamp": log.get("timestamp", ""),
                        "eventType": log.get("event_type", "unknown"),
                        "tool": log.get("tool", "system"),
                        "message": log.get("message", ""),
                        "actionTaken": log.get("action_taken", ""),
                        "severity": log.get("level", "INFO"),
                        "metadata": log.get("metadata", {})
                    })
                
                return {
                    "logs": formatted_logs,
                    "total": total_count,
                    "offset": offset,
                    "limit": limit
                }
    except Exception as e:
        log_event("error", "Logger", f"Failed to retrieve logs: {str(e)}", "error")
    
    return {
        "logs": [],
        "total": 0,
        "offset": offset,
        "limit": limit
    }

def clear_logs():
    """
    Clear all security event logs
    """
    try:
        if os.path.exists(LOG_FILE):
            os.remove(LOG_FILE)
        log_event("system", "Logger", "Security logs cleared", "clear")
        return True
    except Exception as e:
        log_event("error", "Logger", f"Failed to clear logs: {str(e)}", "error")
        return False

# Initialize with startup log
log_event("system", "Guardian Logger", "Guardian Security Logger initialized", "startup")

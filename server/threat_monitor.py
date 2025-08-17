import os
import time
import threading
import json
import glob
import re
from pathlib import Path
from typing import Dict, List, Any, Optional, Callable
from datetime import datetime, timedelta
import psutil
from logger import logger

class ThreatMonitor:
    """Real-time threat monitoring and notification system"""
    
    def __init__(self):
        self.monitoring = False
        self.monitor_thread = None
        self.notification_callbacks = []
        self.last_scan_times = {}
        self.threat_patterns = {
            # Common threat indicators across security software
            'virus': ['virus', 'trojan', 'malware', 'infected', 'threat detected'],
            'suspicious': ['suspicious', 'potentially unwanted', 'adware', 'pup'],
            'blocked': ['blocked', 'quarantined', 'denied', 'prevented'],
            'phishing': ['phishing', 'fraudulent', 'malicious url', 'dangerous site']
        }
        self.security_tools = self._get_comprehensive_security_tools()
    
    def _get_comprehensive_security_tools(self) -> Dict[str, Dict]:
        """Comprehensive list of security software to monitor"""
        return {
            "Windows Defender": {
                "log_paths": [
                    "C:\\ProgramData\\Microsoft\\Windows Defender\\Support\\*.log",
                    "C:\\Windows\\System32\\winevt\\Logs\\Microsoft-Windows-Windows Defender%4Operational.evtx"
                ],
                "process_names": ["MsMpEng.exe", "MpCmdRun.exe", "SecurityHealthService.exe"],
                "notification_events": ["threat detected", "quarantine", "blocked", "malware found"],
                "category": "antivirus"
            },
            "Norton": {
                "log_paths": [
                    "C:\\Users\\*\\AppData\\Local\\Norton\\Logs\\*.log",
                    "C:\\ProgramData\\Norton\\{*}\\Logs\\*.log"
                ],
                "process_names": ["Norton.exe", "ccSvcHst.exe", "NortonSecurity.exe"],
                "notification_events": ["virus detected", "threat blocked", "suspicious activity"],
                "category": "antivirus"
            },
            "McAfee": {
                "log_paths": [
                    "C:\\ProgramData\\McAfee\\MSC\\Logs\\*.log",
                    "C:\\Users\\*\\AppData\\Local\\McAfee\\MSC\\Logs\\*.log"
                ],
                "process_names": ["mcuihost.exe", "McAfeeService.exe", "mfemms.exe"],
                "notification_events": ["virus found", "threat detected", "blocked", "quarantined"],
                "category": "antivirus"
            },
            "Kaspersky": {
                "log_paths": [
                    "C:\\ProgramData\\Kaspersky Lab\\*\\Reports\\*.rpt",
                    "C:\\Users\\*\\AppData\\Roaming\\Kaspersky Lab\\*\\*.log"
                ],
                "process_names": ["avp.exe", "klnagent.exe", "kav.exe"],
                "notification_events": ["threat detected", "virus found", "malicious object"],
                "category": "antivirus"
            },
            "Avast": {
                "log_paths": [
                    "C:\\ProgramData\\AVAST Software\\Avast\\log\\*.log",
                    "C:\\Users\\*\\AppData\\Roaming\\AVAST Software\\Avast\\log\\*.log"
                ],
                "process_names": ["AvastUI.exe", "AvastSvc.exe", "avast.exe"],
                "notification_events": ["virus blocked", "threat detected", "malware found"],
                "category": "antivirus"
            },
            "AVG": {
                "log_paths": [
                    "C:\\ProgramData\\AVG\\Antivirus\\log\\*.log",
                    "C:\\Users\\*\\AppData\\Local\\AVG\\Antivirus\\log\\*.log"
                ],
                "process_names": ["AVGUI.exe", "AVGSvc.exe", "avgcsrva.exe"],
                "notification_events": ["threat detected", "virus found", "blocked"],
                "category": "antivirus"
            },
            "Bitdefender": {
                "log_paths": [
                    "C:\\ProgramData\\Bitdefender\\Desktop\\Profiles\\*\\Logs\\*.log",
                    "C:\\Users\\*\\AppData\\Roaming\\Bitdefender\\Desktop\\Profiles\\*\\*.log"
                ],
                "process_names": ["bdagent.exe", "vsserv.exe", "bdservicehost.exe"],
                "notification_events": ["threat detected", "virus found", "quarantined"],
                "category": "antivirus"
            },
            "ESET": {
                "log_paths": [
                    "C:\\ProgramData\\ESET\\ESET Security\\Logs\\*.log",
                    "C:\\Users\\*\\AppData\\Local\\ESET\\ESET Security\\Logs\\*.log"
                ],
                "process_names": ["ekrn.exe", "egui.exe", "ecmd.exe"],
                "notification_events": ["threat detected", "infected object", "quarantine"],
                "category": "antivirus"
            },
            "Trend Micro": {
                "log_paths": [
                    "C:\\ProgramData\\Trend Micro\\*\\Log\\*.log",
                    "C:\\Users\\*\\AppData\\Local\\Trend Micro\\*\\Log\\*.log"
                ],
                "process_names": ["UfSeAgnt.exe", "TmProxy.exe", "coreServiceShell.exe"],
                "notification_events": ["virus detected", "threat blocked", "malware"],
                "category": "antivirus"
            },
            "Malwarebytes": {
                "log_paths": [
                    "C:\\ProgramData\\Malwarebytes\\MBAMService\\logs\\*.log",
                    "C:\\Users\\*\\AppData\\Local\\Malwarebytes\\*.log"
                ],
                "process_names": ["mbam.exe", "MBAMService.exe", "mbamtray.exe"],
                "notification_events": ["malware detected", "quarantined", "blocked website"],
                "category": "anti-malware"
            },
            "ClamWin": {
                "log_paths": [
                    "C:\\Users\\*\\AppData\\Local\\ClamWin\\*.log",
                    "C:\\ProgramData\\ClamWin\\*.log"
                ],
                "process_names": ["ClamWin.exe", "clamscan.exe", "clamd.exe"],
                "notification_events": ["FOUND", "infected", "virus detected"],
                "category": "antivirus"
            }
        }
    
    def add_notification_callback(self, callback: Callable[[Dict], None]):
        """Add a callback function for threat notifications"""
        self.notification_callbacks.append(callback)
        logger.info(f"Added notification callback: {callback.__name__}")
    
    def start_monitoring(self):
        """Start real-time threat monitoring"""
        if self.monitoring:
            return
        
        self.monitoring = True
        self.monitor_thread = threading.Thread(target=self._monitoring_loop, daemon=True)
        self.monitor_thread.start()
        logger.info("Threat monitoring started")
    
    def stop_monitoring(self):
        """Stop threat monitoring"""
        self.monitoring = False
        if self.monitor_thread:
            self.monitor_thread.join(timeout=5)
        logger.info("Threat monitoring stopped")
    
    def _monitoring_loop(self):
        """Main monitoring loop"""
        while self.monitoring:
            try:
                # Check for new threats from all security tools
                threats = self._scan_for_threats()
                for threat in threats:
                    self._send_notification(threat)
                
                # Monitor running processes for security tools
                self._monitor_security_processes()
                
                # Check network connections for suspicious activity
                self._monitor_network_activity()
                
                time.sleep(5)  # Check every 5 seconds
                
            except Exception as e:
                logger.error(f"Error in monitoring loop: {e}")
                time.sleep(10)  # Wait longer on error
    
    def _scan_for_threats(self) -> List[Dict]:
        """Scan security tool logs for new threats"""
        threats = []
        current_time = datetime.now()
        
        for tool_name, config in self.security_tools.items():
            try:
                # Check if tool is active
                if not self._is_tool_active(tool_name, config):
                    continue
                
                # Scan log files for threats
                for log_pattern in config.get('log_paths', []):
                    log_files = glob.glob(log_pattern, recursive=True)
                    
                    for log_file in log_files:
                        try:
                            last_scan = self.last_scan_times.get(log_file, current_time - timedelta(hours=1))
                            new_threats = self._parse_log_file(log_file, last_scan, tool_name, config)
                            threats.extend(new_threats)
                            self.last_scan_times[log_file] = current_time
                            
                        except Exception as e:
                            logger.debug(f"Could not read log file {log_file}: {e}")
                            
            except Exception as e:
                logger.error(f"Error scanning {tool_name}: {e}")
        
        return threats
    
    def _parse_log_file(self, log_file: str, since: datetime, tool_name: str, config: Dict) -> List[Dict]:
        """Parse log file for threat indicators"""
        threats = []
        
        try:
            with open(log_file, 'r', encoding='utf-8', errors='ignore') as f:
                lines = f.readlines()
            
            for line in lines[-100:]:  # Check last 100 lines for performance
                # Check for notification events
                for event in config.get('notification_events', []):
                    if event.lower() in line.lower():
                        # Extract additional information
                        threat_info = self._extract_threat_info(line, tool_name)
                        if threat_info:
                            threats.append(threat_info)
                            break
        
        except Exception as e:
            logger.debug(f"Error parsing log file {log_file}: {e}")
        
        return threats
    
    def _extract_threat_info(self, log_line: str, tool_name: str) -> Optional[Dict]:
        """Extract threat information from log line"""
        threat_info = {
            'timestamp': datetime.now().isoformat(),
            'tool': tool_name,
            'severity': 'high',
            'type': 'threat_detected',
            'raw_message': log_line.strip()
        }
        
        # Extract file path if present
        file_patterns = [
            r'([A-Za-z]:\\[^\\/:*?"<>|\r\n]+)',  # Windows path
            r'(/[^/\s:]+(?:/[^/\s:]+)*)',        # Unix path
        ]
        
        for pattern in file_patterns:
            match = re.search(pattern, log_line)
            if match:
                threat_info['file_path'] = match.group(1)
                break
        
        # Determine threat type
        line_lower = log_line.lower()
        if any(word in line_lower for word in self.threat_patterns['virus']):
            threat_info['threat_type'] = 'virus'
            threat_info['severity'] = 'critical'
        elif any(word in line_lower for word in self.threat_patterns['suspicious']):
            threat_info['threat_type'] = 'suspicious'
            threat_info['severity'] = 'medium'
        elif any(word in line_lower for word in self.threat_patterns['blocked']):
            threat_info['threat_type'] = 'blocked'
            threat_info['severity'] = 'low'
        elif any(word in line_lower for word in self.threat_patterns['phishing']):
            threat_info['threat_type'] = 'phishing'
            threat_info['severity'] = 'high'
        
        # Extract threat name if possible
        threat_patterns = [
            r'virus[:\s]+([a-zA-Z0-9\.\-_/\\]+)',
            r'trojan[:\s]+([a-zA-Z0-9\.\-_/\\]+)',
            r'malware[:\s]+([a-zA-Z0-9\.\-_/\\]+)',
            r'threat[:\s]+([a-zA-Z0-9\.\-_/\\]+)'
        ]
        
        for pattern in threat_patterns:
            match = re.search(pattern, line_lower)
            if match:
                threat_info['threat_name'] = match.group(1)
                break
        
        return threat_info
    
    def _is_tool_active(self, tool_name: str, config: Dict) -> bool:
        """Check if security tool is currently active"""
        process_names = config.get('process_names', [])
        
        for proc in psutil.process_iter(['pid', 'name']):
            try:
                if proc.info['name'] in process_names:
                    return True
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                continue
        
        return False
    
    def _monitor_security_processes(self):
        """Monitor security tool processes for status changes"""
        active_tools = []
        
        for tool_name, config in self.security_tools.items():
            if self._is_tool_active(tool_name, config):
                active_tools.append(tool_name)
        
        # Log active security tools
        if active_tools:
            logger.debug(f"Active security tools: {', '.join(active_tools)}")
    
    def _monitor_network_activity(self):
        """Monitor network connections for suspicious activity"""
        try:
            connections = psutil.net_connections(kind='inet')
            suspicious_ports = [1337, 31337, 12345, 54321]  # Common malware ports
            
            for conn in connections:
                if conn.laddr and conn.laddr.port in suspicious_ports:
                    threat_info = {
                        'timestamp': datetime.now().isoformat(),
                        'tool': 'Guardian Network Monitor',
                        'severity': 'medium',
                        'type': 'suspicious_network',
                        'threat_type': 'network_anomaly',
                        'raw_message': f"Suspicious network activity on port {conn.laddr.port}",
                        'port': conn.laddr.port,
                        'status': conn.status
                    }
                    self._send_notification(threat_info)
                    
        except Exception as e:
            logger.debug(f"Network monitoring error: {e}")
    
    def _send_notification(self, threat_info: Dict):
        """Send threat notification to all registered callbacks"""
        try:
            # Add notification metadata
            notification = {
                **threat_info,
                'id': f"threat_{int(time.time() * 1000)}",
                'notification_type': 'security_alert',
                'title': self._generate_notification_title(threat_info),
                'message': self._generate_notification_message(threat_info),
                'action_required': self._determine_action_required(threat_info)
            }
            
            # Send to all callbacks
            for callback in self.notification_callbacks:
                try:
                    callback(notification)
                except Exception as e:
                    logger.error(f"Notification callback error: {e}")
            
            logger.warning(f"Security threat notification sent: {notification['title']}")
            
        except Exception as e:
            logger.error(f"Error sending notification: {e}")
    
    def _generate_notification_title(self, threat_info: Dict) -> str:
        """Generate user-friendly notification title"""
        tool = threat_info.get('tool', 'Security System')
        threat_type = threat_info.get('threat_type', 'threat')
        
        titles = {
            'virus': f"🦠 {tool}: Virus Detected!",
            'suspicious': f"⚠️ {tool}: Suspicious File Found",
            'blocked': f"🛡️ {tool}: Threat Blocked",
            'phishing': f"🎣 {tool}: Phishing Attempt Blocked",
            'network_anomaly': f"🌐 Network Monitor: Suspicious Activity"
        }
        
        return titles.get(threat_type, f"🔒 {tool}: Security Alert")
    
    def _generate_notification_message(self, threat_info: Dict) -> str:
        """Generate user-friendly notification message"""
        threat_type = threat_info.get('threat_type', 'threat')
        file_path = threat_info.get('file_path', '')
        threat_name = threat_info.get('threat_name', '')
        
        if threat_type == 'virus':
            msg = "A virus has been detected on your system."
        elif threat_type == 'suspicious':
            msg = "A potentially unwanted program has been found."
        elif threat_type == 'blocked':
            msg = "A security threat has been successfully blocked."
        elif threat_type == 'phishing':
            msg = "A phishing attempt has been prevented."
        elif threat_type == 'network_anomaly':
            msg = "Suspicious network activity detected."
        else:
            msg = "A security event requires your attention."
        
        if file_path:
            msg += f"\n\nFile: {Path(file_path).name}"
        
        if threat_name:
            msg += f"\nThreat: {threat_name}"
        
        return msg
    
    def _determine_action_required(self, threat_info: Dict) -> str:
        """Determine what action user should take"""
        severity = threat_info.get('severity', 'medium')
        threat_type = threat_info.get('threat_type', 'threat')
        
        if severity == 'critical':
            return "immediate"  # Require immediate user attention
        elif threat_type == 'blocked':
            return "none"       # Already handled
        else:
            return "review"     # User should review but not urgent

# Global threat monitor instance
threat_monitor = ThreatMonitor()
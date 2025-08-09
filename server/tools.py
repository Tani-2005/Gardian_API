import os
import shutil
import platform
from typing import Dict, Optional

def discover_tools() -> Dict[str, Dict[str, str]]:
    """
    Dynamically discover installed security tools on the system
    Returns a dictionary with tool names and their executable paths
    """
    discovered = {}
    
    # Cross-platform security tools to search for
    security_tools = {
        # Antivirus tools
        "ClamWin": {
            "windows": ["C:\\Program Files\\ClamWin\\bin\\clamscan.exe", "C:\\Program Files (x86)\\ClamWin\\bin\\clamscan.exe"],
            "linux": ["/usr/bin/clamscan", "/usr/local/bin/clamscan"],
            "commands": ["clamscan"]
        },
        "ClamAV": {
            "linux": ["/usr/bin/clamav", "/usr/local/bin/clamav"],
            "commands": ["clamav"]
        },
        
        # Network tools
        "Wireshark": {
            "windows": ["C:\\Program Files\\Wireshark\\wireshark.exe"],
            "linux": ["/usr/bin/wireshark", "/usr/local/bin/wireshark"],
            "macos": ["/Applications/Wireshark.app/Contents/MacOS/Wireshark"],
            "commands": ["wireshark"]
        },
        "nmap": {
            "windows": ["C:\\Program Files\\Nmap\\nmap.exe", "C:\\Program Files (x86)\\Nmap\\nmap.exe"],
            "linux": ["/usr/bin/nmap", "/usr/local/bin/nmap"],
            "commands": ["nmap"]
        },
        
        # System security
        "Windows Defender": {
            "windows": ["C:\\Program Files\\Windows Defender\\MsMpEng.exe"],
            "service": True
        },
        "Windows Firewall": {
            "windows": ["System Service"],
            "service": True
        },
        
        # Other security tools
        "Sophos": {
            "windows": ["C:\\Program Files\\Sophos\\Sophos Endpoint Agent\\SavService.exe"],
            "linux": ["/opt/sophos-av/bin/savdctl"],
            "commands": ["sophos"]
        },
        "McAfee": {
            "windows": ["C:\\Program Files\\McAfee\\Agent\\masvc.exe"],
            "commands": ["mcafee"]
        }
    }
    
    system = platform.system().lower()
    
    for tool_name, paths in security_tools.items():
        found_path = None
        version = None
        
        # Check platform-specific paths
        if system == "windows" and "windows" in paths:
            for path in paths["windows"]:
                if os.path.exists(path):
                    found_path = path
                    break
        elif system == "linux" and "linux" in paths:
            for path in paths["linux"]:
                if os.path.exists(path):
                    found_path = path
                    break
        elif system == "darwin" and "macos" in paths:
            for path in paths["macos"]:
                if os.path.exists(path):
                    found_path = path
                    break
        
        # Check if tool is available in PATH
        if not found_path and "commands" in paths:
            for cmd in paths["commands"]:
                cmd_path = shutil.which(cmd)
                if cmd_path:
                    found_path = cmd_path
                    break
        
        # Handle system services
        if not found_path and paths.get("service"):
            found_path = "System Service"
        
        if found_path:
            discovered[tool_name] = {
                "path": found_path,
                "version": get_tool_version(tool_name, found_path)
            }
    
    return discovered

def get_tool_version(tool_name: str, path: str) -> str:
    """
    Attempt to get version information for a security tool
    """
    # Default versions for demo purposes
    default_versions = {
        "ClamWin": "0.103.6",
        "ClamAV": "1.0.0",
        "Wireshark": "4.2.0",
        "nmap": "7.94",
        "Windows Defender": "4.18.24090.5",
        "Windows Firewall": "10.0.22631",
        "Sophos": "10.8.11",
        "McAfee": "14.0.0"
    }
    
    return default_versions.get(tool_name, "Unknown")

def check_windows_registry():
    """
    Check Windows Registry for installed security software
    Note: This requires pywin32 which may not be available in all environments
    """
    try:
        import winreg
        
        registry_paths = [
            (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall"),
            (winreg.HKEY_CURRENT_USER, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall")
        ]
        
        security_keywords = ["antivirus", "firewall", "security", "defender", "sophos", "mcafee", "norton", "kaspersky"]
        found_tools = {}
        
        for hkey, reg_path in registry_paths:
            try:
                with winreg.OpenKey(hkey, reg_path) as key:
                    for i in range(winreg.QueryInfoKey(key)[0]):
                        try:
                            subkey_name = winreg.EnumKey(key, i)
                            with winreg.OpenKey(key, subkey_name) as subkey:
                                try:
                                    display_name = winreg.QueryValueEx(subkey, "DisplayName")[0]
                                    if any(keyword in display_name.lower() for keyword in security_keywords):
                                        install_location = ""
                                        try:
                                            install_location = winreg.QueryValueEx(subkey, "InstallLocation")[0]
                                        except FileNotFoundError:
                                            pass
                                        
                                        found_tools[display_name] = {
                                            "path": install_location or "Registry Entry",
                                            "version": "Registry Detected"
                                        }
                                except FileNotFoundError:
                                    continue
                        except OSError:
                            continue
            except OSError:
                continue
        
        return found_tools
        
    except ImportError:
        # pywin32 not available
        return {}
    except Exception:
        return {}

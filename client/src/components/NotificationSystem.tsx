import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  AlertTriangle, 
  X, 
  CheckCircle, 
  Clock,
  Wifi,
  FileText
} from "lucide-react";

interface SecurityNotification {
  id: string;
  timestamp: string;
  tool: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: string;
  threat_type: string;
  title: string;
  message: string;
  action_required: 'none' | 'review' | 'immediate';
  file_path?: string;
  threat_name?: string;
  port?: number;
  status?: string;
}

interface NotificationSystemProps {
  onNotificationUpdate?: (count: number) => void;
}

export default function NotificationSystem({ onNotificationUpdate }: NotificationSystemProps) {
  const [notifications, setNotifications] = useState<SecurityNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    // Set up WebSocket connection for real-time notifications
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/api/notifications`);
    
    ws.onmessage = (event) => {
      try {
        const notification: SecurityNotification = JSON.parse(event.data);
        
        // Add new notification
        setNotifications(prev => {
          const updated = [notification, ...prev].slice(0, 50); // Keep last 50 notifications
          onNotificationUpdate?.(updated.filter(n => n.action_required !== 'none').length);
          return updated;
        });

        // Show browser notification for critical threats
        if (notification.severity === 'critical' || notification.action_required === 'immediate') {
          showBrowserNotification(notification);
        }

        // Auto-show notification panel for high priority alerts
        if (notification.severity === 'critical' || notification.severity === 'high') {
          setShowNotifications(true);
        }

      } catch (error) {
        console.error('Failed to parse notification:', error);
      }
    };

    ws.onopen = () => {
      console.log('Connected to notification system');
    };

    ws.onclose = () => {
      console.log('Disconnected from notification system');
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        window.location.reload();
      }, 5000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, [onNotificationUpdate]);

  const showBrowserNotification = (notification: SecurityNotification) => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          tag: notification.id,
          requireInteraction: notification.action_required === 'immediate'
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(notification.title, {
              body: notification.message,
              icon: '/favicon.ico',
              tag: notification.id
            });
          }
        });
      }
    }
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => {
      const updated = prev.filter(n => n.id !== id);
      onNotificationUpdate?.(updated.filter(n => n.action_required !== 'none').length);
      return updated;
    });
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    onNotificationUpdate?.(0);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 border-red-500/50 text-red-400';
      case 'high': return 'bg-orange-500/20 border-orange-500/50 text-orange-400';
      case 'medium': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400';
      case 'low': return 'bg-blue-500/20 border-blue-500/50 text-blue-400';
      default: return 'bg-gray-500/20 border-gray-500/50 text-gray-400';
    }
  };

  const getSeverityIcon = (severity: string, threatType: string) => {
    if (threatType === 'network_anomaly') {
      return <Wifi className="h-4 w-4" />;
    }
    
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="h-4 w-4" />;
      case 'medium':
        return <Shield className="h-4 w-4" />;
      case 'low':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getActionButton = (notification: SecurityNotification) => {
    switch (notification.action_required) {
      case 'immediate':
        return (
          <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
            Action Required
          </Button>
        );
      case 'review':
        return (
          <Button size="sm" variant="outline" className="border-orange-500 text-orange-400 hover:bg-orange-500/10">
            Review
          </Button>
        );
      default:
        return null;
    }
  };

  const unreadCount = notifications.filter(n => n.action_required !== 'none').length;

  return (
    <>
      {/* Notification Toggle Button */}
      <Button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative bg-guardian-slate hover:bg-guardian-surface border border-guardian-surface"
      >
        <AlertTriangle className="h-4 w-4 mr-2" />
        Alerts
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 bg-red-500 text-white min-w-[20px] h-5 rounded-full text-xs flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Notification Panel */}
      {showNotifications && (
        <Card className="absolute top-14 right-0 w-96 max-h-96 bg-guardian-slate border-guardian-surface z-50 shadow-2xl">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Security Alerts</h3>
              <div className="flex items-center space-x-2">
                {notifications.length > 0 && (
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={clearAllNotifications}
                    className="text-xs text-gray-400 hover:text-white"
                  >
                    Clear All
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowNotifications(false)}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No security alerts</p>
                  <p className="text-xs">Your system is being monitored</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <Card 
                    key={notification.id} 
                    className={`${getSeverityColor(notification.severity)} border`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-2 flex-1 min-w-0">
                          {getSeverityIcon(notification.severity, notification.threat_type)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {notification.title.replace(/[🦠⚠️🛡️🎣🌐🔒]/g, '').trim()}
                            </p>
                            <p className="text-xs text-gray-300 mt-1">
                              {notification.message.split('\n')[0]}
                            </p>
                            <div className="flex items-center space-x-2 mt-2">
                              <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                {notification.tool}
                              </Badge>
                              <span className="text-xs text-gray-500 flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {new Date(notification.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            {(notification.file_path || notification.threat_name) && (
                              <div className="mt-1 text-xs text-gray-400">
                                {notification.threat_name && (
                                  <div>Threat: {notification.threat_name}</div>
                                )}
                                {notification.file_path && (
                                  <div>File: {notification.file_path.split('\\').pop() || notification.file_path}</div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-start space-x-1 ml-2">
                          {getActionButton(notification)}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => dismissNotification(notification.id)}
                            className="h-6 w-6 p-0 text-gray-400 hover:text-white flex-shrink-0"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="mt-3 pt-3 border-t border-guardian-surface">
                <p className="text-xs text-gray-500 text-center">
                  Monitoring {Object.keys(notifications.reduce((acc, n) => ({...acc, [n.tool]: true}), {})).length} security tools
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}
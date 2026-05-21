import { AlertTriangle, CheckCircle, Clock, XCircle, Eye } from 'lucide-react';

export interface Alert {
  id: string;
  triggered_at: string;
  sensor_type: string;
  severity: string;
  message: string;
  status: string;
  device_name?: string;
}

interface AlertsTableProps {
  alerts: Alert[];
  onAcknowledge: (id: string) => void;
}

const severityConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  critical: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  high: { label: 'High', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  medium: { label: 'Medium', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  low: { label: 'Low', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
};

const statusConfig: Record<string, { label: string; icon: typeof AlertTriangle; color: string }> = {
  active: { label: 'Active', icon: AlertTriangle, color: 'text-red-400' },
  acknowledged: { label: 'Acknowledged', icon: Eye, color: 'text-amber-400' },
  resolved: { label: 'Resolved', icon: CheckCircle, color: 'text-emerald-400' },
};

function formatTimestamp(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AlertsTable({ alerts, onAcknowledge }: AlertsTableProps) {
  if (alerts.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
        <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-white mb-1">No Active Alerts</h3>
        <p className="text-slate-400 text-sm">All sensors are operating normally</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Table Header */}
      <div className="grid grid-cols-[1fr_140px_120px_100px_100px] gap-4 px-6 py-3 border-b border-slate-800 bg-slate-900/50">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Timestamp</span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sensor Type</span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Severity</span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-slate-800/50">
        {alerts.map((alert) => {
          const severity = severityConfig[alert.severity] || severityConfig.low;
          const status = statusConfig[alert.status] || statusConfig.active;
          const StatusIcon = status.icon;

          return (
            <div
              key={alert.id}
              className="grid grid-cols-[1fr_140px_120px_100px_100px] gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors items-center"
            >
              {/* Timestamp */}
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <div>
                  <span className="text-sm text-white">{formatTimestamp(alert.triggered_at)}</span>
                  {alert.message && (
                    <p className="text-xs text-slate-500 truncate max-w-xs">{alert.message}</p>
                  )}
                </div>
              </div>

              {/* Sensor Type */}
              <div>
                <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${
                  alert.sensor_type === 'vibration' ? 'text-cyan-400' : 'text-slate-300'
                }`}>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {alert.sensor_type.charAt(0).toUpperCase() + alert.sensor_type.slice(1)}
                </span>
              </div>

              {/* Severity */}
              <div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${severity.color} ${severity.bg} border ${severity.border}`}>
                  {severity.label}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center gap-1.5">
                <StatusIcon className={`w-4 h-4 ${status.color}`} />
                <span className={`text-sm font-medium ${status.color}`}>{status.label}</span>
              </div>

              {/* Actions */}
              <div className="flex justify-end">
                {alert.status === 'active' && (
                  <button
                    onClick={() => onAcknowledge(alert.id)}
                    className="text-xs font-medium text-slate-400 hover:text-amber-400 px-3 py-1.5 rounded-lg hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-all"
                  >
                    Acknowledge
                  </button>
                )}
                {alert.status !== 'active' && (
                  <span className="text-xs text-slate-600">--</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

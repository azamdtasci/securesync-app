import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/clerk-react';
import { supabase } from '../lib/supabase';
import Sidebar from '../components/Sidebar';
import RegisterDeviceModal from '../components/RegisterDeviceModal';
import AlertsTable, { type Alert } from '../components/AlertsTable';
import {
  Radio,
  Bell,
  Plus,
  Activity,
  Battery,
  ShieldAlert,
} from 'lucide-react';

interface Device {
  id: string;
  name: string;
  sensor_type: string;
  location: string;
  status: string;
  battery_level: number;
  last_heartbeat: string;
}

// Sample data. Alerts are not loaded from the database yet.
const SAMPLE_ALERTS: Alert[] = [
  {
    id: '1',
    triggered_at: new Date(Date.now() - 2 * 60000).toISOString(),
    sensor_type: 'vibration',
    severity: 'critical',
    message: 'Sustained vibration detected above threshold at front entrance',
    status: 'active',
  },
  {
    id: '2',
    triggered_at: new Date(Date.now() - 8 * 60000).toISOString(),
    sensor_type: 'vibration',
    severity: 'high',
    message: 'Repeated vibration pattern detected on east wall sensor',
    status: 'active',
  },
  {
    id: '3',
    triggered_at: new Date(Date.now() - 23 * 60000).toISOString(),
    sensor_type: 'vibration',
    severity: 'medium',
    message: 'Minor vibration spike on garage door sensor',
    status: 'acknowledged',
  },
  {
    id: '4',
    triggered_at: new Date(Date.now() - 47 * 60000).toISOString(),
    sensor_type: 'vibration',
    severity: 'low',
    message: 'Ambient vibration detected near window sensor 3',
    status: 'acknowledged',
  },
  {
    id: '5',
    triggered_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    sensor_type: 'vibration',
    severity: 'high',
    message: 'Impact-level vibration on perimeter fence sensor',
    status: 'resolved',
  },
  {
    id: '6',
    triggered_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    sensor_type: 'vibration',
    severity: 'medium',
    message: 'Intermittent vibration readings from basement sensor',
    status: 'resolved',
  },
];

export default function DashboardPage() {
  const { user } = useUser();
  const [activeView, setActiveView] = useState('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>(SAMPLE_ALERTS);
  const [loading, setLoading] = useState(true);

  const fetchDevices = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('devices')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setDevices(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const handleAcknowledge = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'acknowledged' } : a))
    );
  };

  const activeAlerts = alerts.filter((a) => a.status === 'active').length;
  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === 'active').length;

  const averageBattery = totalDevices
    ? `${Math.round(devices.reduce((sum, d) => sum + d.battery_level, 0) / totalDevices)}%`
    : '--';

  const stats = [
    {
      label: 'Total Devices',
      value: totalDevices,
      icon: Radio,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
    },
    {
      label: 'Active Alerts',
      value: activeAlerts,
      icon: ShieldAlert,
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
    },
    {
      label: 'Online Sensors',
      value: onlineDevices,
      icon: Activity,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
    },
    {
      label: 'Average Battery',
      value: averageBattery,
      icon: Battery,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
    },
  ];

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">
                {activeView === 'dashboard' && 'Dashboard'}
                {activeView === 'devices' && 'Devices'}
                {activeView === 'alerts' && 'Alerts'}
                {activeView === 'settings' && 'Settings'}
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                {activeView === 'dashboard' && 'Overview of your security network'}
                {activeView === 'devices' && 'Manage your connected sensors'}
                {activeView === 'alerts' && 'Monitor and respond to security events'}
                {activeView === 'settings' && 'Configure your SecureSync system'}
              </p>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl px-5 py-2.5 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4" />
              Register New Device
            </button>
          </div>

          {/* Dashboard View */}
          {activeView === 'dashboard' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className={`bg-slate-900 border ${stat.border} rounded-2xl p-5`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-slate-400">{stat.label}</span>
                        <div className={`w-9 h-9 rounded-lg ${stat.bg} border ${stat.border} flex items-center justify-center`}>
                          <Icon className={`w-4 h-4 ${stat.color}`} />
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Recent Alerts */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-red-400" />
                    Recent Alerts
                  </h3>
                  <button
                    onClick={() => setActiveView('alerts')}
                    className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    View all
                  </button>
                </div>
                <AlertsTable alerts={alerts} onAcknowledge={handleAcknowledge} />
              </div>
            </div>
          )}

          {/* Devices View */}
          {activeView === 'devices' && (
            <div>
              {loading ? (
                <div className="text-center py-12 text-slate-400">Loading devices...</div>
              ) : devices.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                  <Radio className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-white mb-1">No Devices Yet</h3>
                  <p className="text-slate-400 text-sm mb-4">Register your first sensor to get started</p>
                  <button
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl px-5 py-2.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Register Device
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {devices.map((device) => (
                    <div
                      key={device.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-white font-semibold">{device.name}</h4>
                          <p className="text-slate-400 text-sm">{device.location}</p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md ${
                            device.status === 'active'
                              ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                              : 'text-slate-400 bg-slate-500/10 border border-slate-500/20'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            device.status === 'active' ? 'bg-emerald-400' : 'bg-slate-500'
                          }`} />
                          {device.status === 'active' ? 'Online' : 'Offline'}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5" />
                          {device.sensor_type}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Battery className="w-3.5 h-3.5" />
                          {device.battery_level}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Alerts View */}
          {activeView === 'alerts' && (
            <AlertsTable alerts={alerts} onAcknowledge={handleAcknowledge} />
          )}

          {/* Settings View */}
          {activeView === 'settings' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
              <h3 className="text-lg font-semibold text-white mb-4">System Settings</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between py-3 border-b border-slate-800">
                  <div>
                    <p className="text-sm font-medium text-white">Alert Notifications</p>
                    <p className="text-xs text-slate-400">Receive push notifications for critical alerts</p>
                  </div>
                  <div className="w-11 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow" />
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-slate-800">
                  <div>
                    <p className="text-sm font-medium text-white">Vibration Sensitivity</p>
                    <p className="text-xs text-slate-400">Threshold for vibration sensor triggers</p>
                  </div>
                  <span className="text-sm text-emerald-400 font-medium">High</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-slate-800">
                  <div>
                    <p className="text-sm font-medium text-white">Auto-Acknowledge</p>
                    <p className="text-xs text-slate-400">Automatically resolve low-severity alerts after 1 hour</p>
                  </div>
                  <div className="w-11 h-6 bg-slate-700 rounded-full relative cursor-pointer">
                    <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-slate-400 rounded-full shadow" />
                  </div>
                </div>
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-white">Data Retention</p>
                    <p className="text-xs text-slate-400">How long to keep alert history</p>
                  </div>
                  <span className="text-sm text-slate-300 font-medium">90 days</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <RegisterDeviceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onRegistered={fetchDevices}
      />
    </div>
  );
}

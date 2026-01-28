'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Dashboard } from '@/components/Dashboard';
import { AdherenceChart } from '@/components/AdherenceChart';
import { MedicationList } from '@/components/MedicationList';
import { PillOrganizer } from '@/components/PillOrganizer';
import { SideEffectsTracker } from '@/components/SideEffectsTracker';
import { CaregiverManagement } from '@/components/CaregiverManagement';
import { Settings } from '@/components/Settings';
import { ReminderNotifications } from '@/components/ReminderNotifications';
import { MonitoringDashboard } from '@/components/MonitoringDashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LayoutDashboard,
  Pill,
  CalendarDays,
  TrendingUp,
  AlertTriangle,
  Users,
  Settings as SettingsIcon,
  LogOut,
  Monitor } from
'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout, hasRole, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Pill className="h-12 w-12 animate-pulse text-blue-600 mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                MedTrack
              </h1>
              <p className="text-muted-foreground mt-1">
                Your personal medication adherence companion
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="mr-2">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </Badge>
              <Button
                variant={activeTab === 'settings' ? 'default' : 'outline'}
                onClick={() => setActiveTab('settings')} className="!bg-slate-50">
                <SettingsIcon className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="!bg-slate-50">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap w-full justify-start gap-1 h-auto">
            <TabsTrigger value="dashboard" className="flex-col gap-1 py-3">
              <LayoutDashboard className="h-4 w-4" />
              <span className="text-xs">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="medications" className="flex-col gap-1 py-3">
              <Pill className="h-4 w-4" />
              <span className="text-xs">Medications</span>
            </TabsTrigger>
            <TabsTrigger value="organizer" className="flex-col gap-1 py-3">
              <CalendarDays className="h-4 w-4" />
              <span className="text-xs">Organizer</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex-col gap-1 py-3">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="side-effects" className="flex-col gap-1 py-3">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs">Side Effects</span>
            </TabsTrigger>
            <TabsTrigger value="caregivers" className="flex-col gap-1 py-3">
              <Users className="h-4 w-4" />
              <span className="text-xs">Caregivers</span>
            </TabsTrigger>
            {hasRole(['doctor', 'nurse']) && (
              <TabsTrigger value="monitoring" className="flex-col gap-1 py-3">
                <Monitor className="h-4 w-4" />
                <span className="text-xs">Monitoring</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="settings" className="flex-col gap-1 py-3">
              <SettingsIcon className="h-4 w-4" />
              <span className="text-xs">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {hasRole(['doctor', 'nurse', 'caregiver']) && <MonitoringDashboard />}
            <ReminderNotifications />
            <Dashboard />
            <AdherenceChart />
          </TabsContent>

          <TabsContent value="medications">
            <MedicationList />
          </TabsContent>

          <TabsContent value="organizer">
            <PillOrganizer />
          </TabsContent>

          <TabsContent value="analytics">
            <div className="space-y-6">
              <AdherenceChart />
              <Dashboard />
            </div>
          </TabsContent>

          <TabsContent value="side-effects">
            <SideEffectsTracker />
          </TabsContent>

          <TabsContent value="caregivers">
            <CaregiverManagement />
          </TabsContent>

          {hasRole(['doctor', 'nurse']) && (
            <TabsContent value="monitoring">
              <MonitoringDashboard />
            </TabsContent>
          )}

          <TabsContent value="settings">
            <Settings />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>MedTrack - Medication Adherence Tracking System</p>
          <p className="mt-1">
            Always consult with your healthcare provider before making changes to your medication routine
          </p>
        </footer>
      </div>
    </div>);

}
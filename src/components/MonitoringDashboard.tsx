'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Activity, TrendingDown, AlertTriangle } from 'lucide-react';

type PatientStats = {
  patientId: string;
  patientName: string;
  totalMedications: number;
  adherenceRate: number;
  missedDoses: number;
  lastActivity: string;
};

export function MonitoringDashboard() {
  const { user, hasRole } = useAuth();
  const [stats, setStats] = useState<PatientStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasRole(['doctor', 'nurse', 'caregiver'])) return;

    // In a real app, fetch from API
    // For now, show mock data structure
    setStats([]);
    setLoading(false);
  }, [hasRole]);

  if (!hasRole(['doctor', 'nurse', 'caregiver'])) {
    return null;
  }

  const overallAdherence = stats.length > 0
    ? stats.reduce((acc, s) => acc + s.adherenceRate, 0) / stats.length
    : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Patient Monitoring Dashboard
          </CardTitle>
          <CardDescription>
            {user?.role === 'doctor' && 'Monitor all your patients'}
            {user?.role === 'nurse' && 'Monitor assigned patients'}
            {user?.role === 'caregiver' && 'Monitor care recipients'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Patients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <span className="text-3xl font-bold">{stats.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Average Adherence
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-green-600" />
                  <span className="text-3xl font-bold">
                    {overallAdherence.toFixed(0)}%
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Attention Needed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  <span className="text-3xl font-bold">
                    {stats.filter((s) => s.adherenceRate < 80).length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {loading ? (
            <p className="text-muted-foreground">Loading patient data...</p>
          ) : stats.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No patient data available. Patient monitoring features will be available once patients are assigned.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Medications</TableHead>
                  <TableHead>Adherence Rate</TableHead>
                  <TableHead>Missed Doses</TableHead>
                  <TableHead>Last Activity</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.map((stat) => (
                  <TableRow key={stat.patientId}>
                    <TableCell className="font-medium">{stat.patientName}</TableCell>
                    <TableCell>{stat.totalMedications}</TableCell>
                    <TableCell>
                      <Badge variant={stat.adherenceRate >= 80 ? 'default' : 'destructive'}>
                        {stat.adherenceRate.toFixed(0)}%
                      </Badge>
                    </TableCell>
                    <TableCell>{stat.missedDoses}</TableCell>
                    <TableCell>{stat.lastActivity}</TableCell>
                    <TableCell>
                      <Badge variant={stat.adherenceRate >= 80 ? 'secondary' : 'destructive'}>
                        {stat.adherenceRate >= 80 ? 'Good' : 'Needs Attention'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import { useMedicationStore } from '@/store/useMedicationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Pill, 
  TrendingUp, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Flame,
  Calendar,
  Activity
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

export function Dashboard() {
  const { 
    medications, 
    getAdherenceRate, 
    getCurrentStreak, 
    getLongestStreak,
    getUpcomingDoses,
    getMedicationsNeedingRefill,
    doseRecords
  } = useMedicationStore();

  const adherenceRate = getAdherenceRate(7);
  const currentStreak = getCurrentStreak();
  const longestStreak = getLongestStreak();
  const upcomingDoses = getUpcomingDoses();
  const needRefill = getMedicationsNeedingRefill(7);

  // Get today's doses
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayRecords = doseRecords.filter((record) => {
    const recordDate = new Date(record.scheduledTime);
    return recordDate >= today && recordDate < tomorrow;
  });

  const takenToday = todayRecords.filter(r => r.status === 'taken').length;
  const totalToday = todayRecords.length;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Medications</CardTitle>
            <Pill className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{medications.length}</div>
            <p className="text-xs text-muted-foreground">
              {needRefill.length > 0 && `${needRefill.length} need refill soon`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Adherence Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{adherenceRate}%</div>
            <Progress value={adherenceRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentStreak} days</div>
            <p className="text-xs text-muted-foreground">
              Best: {longestStreak} days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Progress</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{takenToday}/{totalToday}</div>
            <Progress value={totalToday > 0 ? (takenToday / totalToday) * 100 : 0} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">Doses taken</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      {needRefill.length > 0 && (
        <Card className="border-orange-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Refill Reminders
            </CardTitle>
            <CardDescription>These medications need refilling soon</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {needRefill.map((med) => (
                <div key={med.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{med.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {med.remainingPills} pills left • Refill by {med.refillDate ? format(new Date(med.refillDate), 'MMM dd, yyyy') : 'N/A'}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-orange-500">
                    <Calendar className="h-3 w-3 mr-1" />
                    Soon
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Doses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Upcoming Doses
          </CardTitle>
          <CardDescription>Your medication schedule for today</CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingDoses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-green-500 mb-2" />
              <p className="text-sm text-muted-foreground">
                All doses for today are complete! Great job! 🎉
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingDoses.slice(0, 5).map((dose, idx) => {
                const [hours, minutes] = dose.time.split(':');
                const doseTime = new Date();
                doseTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

                return (
                  <div key={`${dose.medication.id}-${idx}`} className="flex items-center gap-4 p-3 border rounded-lg hover:bg-accent transition-colors">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      dose.medication.color ? 'text-white' : 'bg-primary/10 text-primary'
                    }`} style={dose.medication.color ? { backgroundColor: dose.medication.color } : {}}>
                      <Pill className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{dose.medication.name}</p>
                      <p className="text-sm text-muted-foreground">{dose.medication.dosage}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{dose.time}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(doseTime, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      {medications.length === 0 && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>Add your first medication to begin tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full">
              <Pill className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
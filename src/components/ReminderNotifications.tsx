'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Clock, Pill } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatDistanceToNow } from 'date-fns';

type Reminder = {
  medicineId: string;
  medicineName: string;
  patientName: string;
  patientEmail: string;
  time: string;
  reminderTime: string;
  dosage: string;
};

export function ReminderNotifications() {
  const { user, isAuthenticated } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchReminders = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Not authenticated');
          setLoading(false);
          return;
        }

        const response = await fetch('/api/reminders', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          let errorMessage = 'Failed to fetch reminders';
          try {
            const error = await response.json();
            errorMessage = error.error || errorMessage;
          } catch (e) {
            if (response.status === 401) {
              errorMessage = 'Session expired. Please log in again.';
            } else {
              errorMessage = `Failed to fetch reminders: ${response.status}`;
            }
          }
          throw new Error(errorMessage);
        }

        try {
          const data = await response.json();
          setReminders(data.reminders || []);
          setError(null); // Clear any previous errors
        } catch (e) {
          throw new Error('Invalid response from server');
        }
      } catch (err: any) {
        if (err.name === 'TypeError' && err.message.includes('fetch')) {
          setError('Network error. Please check your connection.');
        } else {
          setError(err.message || 'Failed to load reminders');
        }
        setReminders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReminders();

    // Poll for reminders every 5 minutes
    const interval = setInterval(fetchReminders, 5 * 60 * 1000);

    // Check for due reminders every minute
    const checkInterval = setInterval(() => {
      checkDueReminders();
    }, 60 * 1000);

    return () => {
      clearInterval(interval);
      clearInterval(checkInterval);
    };
  }, [isAuthenticated]);

  const checkDueReminders = () => {
    const now = new Date();
    const dueReminders = reminders.filter((reminder) => {
      const reminderTime = new Date(reminder.reminderTime);
      return reminderTime <= now && reminderTime >= new Date(now.getTime() - 5 * 60 * 1000); // Within last 5 minutes
    });

    dueReminders.forEach((reminder) => {
      // Show browser notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Medication Reminder: ${reminder.medicineName}`, {
          body: `Time to take ${reminder.dosage} of ${reminder.medicineName}${user?.role !== 'patient' ? ` for ${reminder.patientName}` : ''}`,
          icon: '/icon.png',
          tag: `reminder-${reminder.medicineId}`,
        });
      }
    });
  };

  useEffect(() => {
    // Request notification permission on mount
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Upcoming Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading reminders...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Upcoming Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Upcoming Reminders
        </CardTitle>
        <CardDescription>
          {reminders.length === 0
            ? 'No upcoming reminders in the next 24 hours'
            : `${reminders.length} reminder${reminders.length !== 1 ? 's' : ''} in the next 24 hours`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {reminders.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No upcoming medication reminders
          </p>
        ) : (
          <div className="space-y-3">
            {reminders.map((reminder, index) => {
              const reminderTime = new Date(reminder.reminderTime);
              const isDue = reminderTime <= new Date();
              const timeUntil = formatDistanceToNow(reminderTime, { addSuffix: true });

              return (
                <Alert
                  key={`${reminder.medicineId}-${reminder.time}-${index}`}
                  className={isDue ? 'border-orange-500 bg-orange-50 dark:bg-orange-950' : ''}
                >
                  <Pill className="h-4 w-4" />
                  <AlertDescription className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="font-semibold">{reminder.medicineName}</div>
                      <div className="text-sm text-muted-foreground">
                        {reminder.dosage} at {reminder.time}
                      </div>
                      {user?.role !== 'patient' && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Patient: {reminder.patientName}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={isDue ? 'destructive' : 'secondary'} className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {timeUntil}
                      </Badge>
                    </div>
                  </AlertDescription>
                </Alert>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

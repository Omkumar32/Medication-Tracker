'use client';

import { useMedicationStore } from '@/store/useMedicationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pill, Check, X, Clock } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';
import { useState } from 'react';

export function PillOrganizer() {
  const { medications, doseRecords, recordDose, updateDoseRecord } = useMedicationStore();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Get week days
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getDoseStatus = (medicationId: string, date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const scheduledTime = new Date(date);
    scheduledTime.setHours(hours, minutes, 0, 0);

    const record = doseRecords.find(
      (r) =>
        r.medicationId === medicationId &&
        new Date(r.scheduledTime).getTime() === scheduledTime.getTime()
    );

    return record;
  };

  const handleTakeDose = (medicationId: string, date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const scheduledTime = new Date(date);
    scheduledTime.setHours(hours, minutes, 0, 0);

    const existingRecord = doseRecords.find(
      (r) =>
        r.medicationId === medicationId &&
        new Date(r.scheduledTime).getTime() === scheduledTime.getTime()
    );

    if (existingRecord) {
      updateDoseRecord(existingRecord.id, {
        status: existingRecord.status === 'taken' ? 'pending' : 'taken',
        takenTime: existingRecord.status === 'taken' ? undefined : new Date().toISOString(),
      });
    } else {
      recordDose({
        id: `dose-${Date.now()}-${Math.random()}`,
        medicationId,
        scheduledTime: scheduledTime.toISOString(),
        status: 'taken',
        takenTime: new Date().toISOString(),
      });
    }
  };

  const handleSkipDose = (medicationId: string, date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const scheduledTime = new Date(date);
    scheduledTime.setHours(hours, minutes, 0, 0);

    const existingRecord = doseRecords.find(
      (r) =>
        r.medicationId === medicationId &&
        new Date(r.scheduledTime).getTime() === scheduledTime.getTime()
    );

    if (existingRecord) {
      updateDoseRecord(existingRecord.id, {
        status: 'skipped',
      });
    } else {
      recordDose({
        id: `dose-${Date.now()}-${Math.random()}`,
        medicationId,
        scheduledTime: scheduledTime.toISOString(),
        status: 'skipped',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="h-5 w-5" />
          Weekly Pill Organizer
        </CardTitle>
        <CardDescription>Track your medication schedule for the week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="border p-2 text-left font-medium w-48">Medication</th>
                {weekDays.map((day) => (
                  <th key={day.toISOString()} className="border p-2 text-center font-medium min-w-[120px]">
                    <div className="text-xs text-muted-foreground">{format(day, 'EEE')}</div>
                    <div className="text-sm">{format(day, 'MMM dd')}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {medications.map((medication) => (
                <tr key={medication.id}>
                  <td className="border p-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          medication.color ? 'text-white' : 'bg-primary/10 text-primary'
                        }`}
                        style={medication.color ? { backgroundColor: medication.color } : {}}
                      >
                        <Pill className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{medication.name}</div>
                        <div className="text-xs text-muted-foreground">{medication.dosage}</div>
                      </div>
                    </div>
                  </td>
                  {weekDays.map((day) => (
                    <td key={day.toISOString()} className="border p-1">
                      <div className="flex flex-col gap-1">
                        {medication.times.map((time) => {
                          const record = getDoseStatus(medication.id, day, time);
                          const isPast = new Date(day).setHours(
                            parseInt(time.split(':')[0]),
                            parseInt(time.split(':')[1])
                          ) < Date.now();

                          return (
                            <div key={time} className="flex items-center justify-center gap-1">
                              <span className="text-xs text-muted-foreground min-w-[40px]">
                                {time}
                              </span>
                              {record ? (
                                <Badge
                                  variant={
                                    record.status === 'taken'
                                      ? 'default'
                                      : record.status === 'skipped'
                                      ? 'secondary'
                                      : 'outline'
                                  }
                                  className="text-xs cursor-pointer"
                                  onClick={() => handleTakeDose(medication.id, day, time)}
                                >
                                  {record.status === 'taken' ? (
                                    <Check className="h-3 w-3" />
                                  ) : record.status === 'skipped' ? (
                                    <X className="h-3 w-3" />
                                  ) : (
                                    <Clock className="h-3 w-3" />
                                  )}
                                </Badge>
                              ) : (
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-6 w-6 p-0"
                                    onClick={() => handleTakeDose(medication.id, day, time)}
                                    title="Mark as taken"
                                  >
                                    <Check className="h-3 w-3" />
                                  </Button>
                                  {isPast && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 w-6 p-0"
                                      onClick={() => handleSkipDose(medication.id, day, time)}
                                      title="Mark as skipped"
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {medications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Pill className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              Add medications to start using the pill organizer
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
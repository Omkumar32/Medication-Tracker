'use client';

import { useMedicationStore } from '@/store/useMedicationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pill, Edit, Trash2, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { AddMedicationDialog } from './AddMedicationDialog';
import type { Medication } from '@/store/useMedicationStore';

export function MedicationList() {
  const { medications, deleteMedication } = useMedicationStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);

  const handleEdit = (medication: Medication) => {
    setEditingMedication(medication);
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this medication?')) {
      deleteMedication(id);
    }
  };

  const handleCloseDialog = () => {
    setIsAddDialogOpen(false);
    setEditingMedication(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Medications</CardTitle>
              <CardDescription>Manage your medication list</CardDescription>
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Pill className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {medications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Pill className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No medications yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add your first medication to start tracking
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Pill className="mr-2 h-4 w-4" />
                Add Medication
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {medications.map((medication) => (
                <div
                  key={medication.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full ${
                          medication.color ? 'text-white' : 'bg-primary/10 text-primary'
                        }`}
                        style={medication.color ? { backgroundColor: medication.color } : {}}
                      >
                        <Pill className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{medication.name}</h3>
                        {medication.genericName && (
                          <p className="text-xs text-muted-foreground">
                            {medication.genericName}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Pill className="h-4 w-4 text-muted-foreground" />
                      <span>{medication.dosage}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{medication.times.join(', ')}</span>
                    </div>
                    {medication.refillDate && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          Refill: {format(new Date(medication.refillDate), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <Badge variant="outline">
                      {medication.remainingPills}/{medication.totalPills} pills
                    </Badge>
                    <Badge>
                      {medication.frequency.replace('-', ' ')}
                    </Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(medication)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(medication.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddMedicationDialog
        open={isAddDialogOpen}
        onOpenChange={handleCloseDialog}
        editingMedication={editingMedication}
      />
    </>
  );
}
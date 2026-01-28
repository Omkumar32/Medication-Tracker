'use client';

import { useState, useEffect } from 'react';
import { useMedicationStore, type Medication } from '@/store/useMedicationStore';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, X } from 'lucide-react';

type AddMedicationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingMedication?: Medication | null;
};

export function AddMedicationDialog({ open, onOpenChange, editingMedication }: AddMedicationDialogProps) {
  const { addMedication, updateMedication } = useMedicationStore();
  
  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    dosage: '',
    frequency: 'once' as const,
    times: ['08:00'],
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    refillDate: '',
    remainingPills: 30,
    totalPills: 30,
    prescribingDoctor: '',
    pharmacy: '',
    instructions: '',
    shape: 'round' as const,
    color: '#6366f1',
  });

  const [timeInput, setTimeInput] = useState('');

  useEffect(() => {
    if (editingMedication) {
      setFormData({
        name: editingMedication.name,
        genericName: editingMedication.genericName || '',
        dosage: editingMedication.dosage,
        frequency: editingMedication.frequency,
        times: editingMedication.times,
        startDate: editingMedication.startDate,
        endDate: editingMedication.endDate || '',
        refillDate: editingMedication.refillDate || '',
        remainingPills: editingMedication.remainingPills,
        totalPills: editingMedication.totalPills,
        prescribingDoctor: editingMedication.prescribingDoctor || '',
        pharmacy: editingMedication.pharmacy || '',
        instructions: editingMedication.instructions || '',
        shape: editingMedication.shape || 'round',
        color: editingMedication.color || '#6366f1',
      });
    } else {
      // Reset form for new medication
      setFormData({
        name: '',
        genericName: '',
        dosage: '',
        frequency: 'once',
        times: ['08:00'],
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        refillDate: '',
        remainingPills: 30,
        totalPills: 30,
        prescribingDoctor: '',
        pharmacy: '',
        instructions: '',
        shape: 'round',
        color: '#6366f1',
      });
    }
  }, [editingMedication, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const medicationData: Medication = {
      id: editingMedication?.id || `med-${Date.now()}`,
      name: formData.name,
      genericName: formData.genericName || undefined,
      dosage: formData.dosage,
      frequency: formData.frequency,
      times: formData.times,
      startDate: formData.startDate,
      endDate: formData.endDate || undefined,
      refillDate: formData.refillDate || undefined,
      remainingPills: formData.remainingPills,
      totalPills: formData.totalPills,
      prescribingDoctor: formData.prescribingDoctor || undefined,
      pharmacy: formData.pharmacy || undefined,
      instructions: formData.instructions || undefined,
      shape: formData.shape || undefined,
      color: formData.color || undefined,
    };

    if (editingMedication) {
      updateMedication(editingMedication.id, medicationData);
    } else {
      addMedication(medicationData);
    }

    onOpenChange(false);
  };

  const addTime = () => {
    if (timeInput && !formData.times.includes(timeInput)) {
      setFormData({ ...formData, times: [...formData.times, timeInput].sort() });
      setTimeInput('');
    }
  };

  const removeTime = (time: string) => {
    setFormData({ ...formData, times: formData.times.filter(t => t !== time) });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingMedication ? 'Edit Medication' : 'Add New Medication'}</DialogTitle>
          <DialogDescription>
            {editingMedication ? 'Update medication details' : 'Add a new medication to your list'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Medication Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Aspirin"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="genericName">Generic Name</Label>
              <Input
                id="genericName"
                value={formData.genericName}
                onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                placeholder="e.g., Acetylsalicylic acid"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage *</Label>
              <Input
                id="dosage"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                placeholder="e.g., 100mg"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency *</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value: any) => setFormData({ ...formData, frequency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="once">Once daily</SelectItem>
                  <SelectItem value="twice">Twice daily</SelectItem>
                  <SelectItem value="thrice">Three times daily</SelectItem>
                  <SelectItem value="four-times">Four times daily</SelectItem>
                  <SelectItem value="as-needed">As needed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Times *</Label>
            <div className="flex gap-2">
              <Input
                type="time"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                placeholder="Add time"
              />
              <Button type="button" onClick={addTime} size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.times.map((time) => (
                <Badge key={time} variant="secondary">
                  {time}
                  <button
                    type="button"
                    onClick={() => removeTime(time)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="refillDate">Refill Date</Label>
              <Input
                id="refillDate"
                type="date"
                value={formData.refillDate}
                onChange={(e) => setFormData({ ...formData, refillDate: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="remainingPills">Remaining Pills *</Label>
              <Input
                id="remainingPills"
                type="number"
                value={formData.remainingPills}
                onChange={(e) => setFormData({ ...formData, remainingPills: parseInt(e.target.value) || 0 })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="totalPills">Total Pills *</Label>
              <Input
                id="totalPills"
                type="number"
                value={formData.totalPills}
                onChange={(e) => setFormData({ ...formData, totalPills: parseInt(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shape">Pill Shape</Label>
              <Select
                value={formData.shape}
                onValueChange={(value: any) => setFormData({ ...formData, shape: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="round">Round</SelectItem>
                  <SelectItem value="oval">Oval</SelectItem>
                  <SelectItem value="capsule">Capsule</SelectItem>
                  <SelectItem value="square">Square</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Pill Color</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-20"
                />
                <Input
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="#6366f1"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="doctor">Prescribing Doctor</Label>
              <Input
                id="doctor"
                value={formData.prescribingDoctor}
                onChange={(e) => setFormData({ ...formData, prescribingDoctor: e.target.value })}
                placeholder="Dr. Smith"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pharmacy">Pharmacy</Label>
              <Input
                id="pharmacy"
                value={formData.pharmacy}
                onChange={(e) => setFormData({ ...formData, pharmacy: e.target.value })}
                placeholder="CVS Pharmacy"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Textarea
              id="instructions"
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              placeholder="Take with food, avoid alcohol..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingMedication ? 'Update' : 'Add'} Medication
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
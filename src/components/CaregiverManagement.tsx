'use client';

import { useMedicationStore } from '@/store/useMedicationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Users, Plus, Trash2, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import type { CaregiverContact } from '@/store/useMedicationStore';

export function CaregiverManagement() {
  const { caregivers, addCaregiver, updateCaregiver, deleteCaregiver } = useMedicationStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    relationship: '',
    email: '',
    phone: '',
    notifyOnMissed: true,
    notifyOnRefill: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const caregiver: CaregiverContact = {
      id: `caregiver-${Date.now()}`,
      name: formData.name,
      relationship: formData.relationship,
      email: formData.email || undefined,
      phone: formData.phone || undefined,
      notifyOnMissed: formData.notifyOnMissed,
      notifyOnRefill: formData.notifyOnRefill,
    };

    addCaregiver(caregiver);
    setFormData({
      name: '',
      relationship: '',
      email: '',
      phone: '',
      notifyOnMissed: true,
      notifyOnRefill: true,
    });
    setIsDialogOpen(false);
  };

  const toggleNotification = (id: string, type: 'missed' | 'refill') => {
    const caregiver = caregivers.find(c => c.id === id);
    if (!caregiver) return;

    if (type === 'missed') {
      updateCaregiver(id, { notifyOnMissed: !caregiver.notifyOnMissed });
    } else {
      updateCaregiver(id, { notifyOnRefill: !caregiver.notifyOnRefill });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Caregivers & Family
            </CardTitle>
            <CardDescription>Manage notifications for family members and caregivers</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Caregiver
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Caregiver</DialogTitle>
                <DialogDescription>
                  Add a family member or caregiver to receive medication notifications
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="relationship">Relationship *</Label>
                  <Input
                    id="relationship"
                    value={formData.relationship}
                    onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                    placeholder="e.g., Spouse, Child, Caregiver"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="space-y-4 pt-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="notifyMissed">Missed Dose Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Notify when a dose is missed
                      </p>
                    </div>
                    <Switch
                      id="notifyMissed"
                      checked={formData.notifyOnMissed}
                      onCheckedChange={(checked) => setFormData({ ...formData, notifyOnMissed: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="notifyRefill">Refill Reminders</Label>
                      <p className="text-sm text-muted-foreground">
                        Notify when medications need refilling
                      </p>
                    </div>
                    <Switch
                      id="notifyRefill"
                      checked={formData.notifyOnRefill}
                      onCheckedChange={(checked) => setFormData({ ...formData, notifyOnRefill: checked })}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Caregiver</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {caregivers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No caregivers added</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add family members or caregivers to keep them informed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {caregivers.map((caregiver) => (
              <div key={caregiver.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{caregiver.name}</h3>
                    <p className="text-sm text-muted-foreground">{caregiver.relationship}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (confirm(`Remove ${caregiver.name} from caregivers?`)) {
                        deleteCaregiver(caregiver.id);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                {(caregiver.email || caregiver.phone) && (
                  <div className="space-y-1 mb-3">
                    {caregiver.email && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{caregiver.email}</span>
                      </div>
                    )}
                    {caregiver.phone && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{caregiver.phone}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2">
                  <Badge
                    variant={caregiver.notifyOnMissed ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleNotification(caregiver.id, 'missed')}
                  >
                    Missed Doses
                  </Badge>
                  <Badge
                    variant={caregiver.notifyOnRefill ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleNotification(caregiver.id, 'refill')}
                  >
                    Refills
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
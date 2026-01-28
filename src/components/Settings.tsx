'use client';

import { useMedicationStore } from '@/store/useMedicationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Settings as SettingsIcon, Plus, X, Bell, User } from 'lucide-react';
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function Settings() {
  const { notificationSettings, userProfile, updateNotificationSettings, updateUserProfile } = useMedicationStore();
  
  const [profile, setProfile] = useState(userProfile);
  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');

  const handleProfileSave = () => {
    updateUserProfile(profile);
  };

  const addAllergy = () => {
    if (newAllergy.trim()) {
      setProfile({
        ...profile,
        allergies: [...profile.allergies, newAllergy.trim()],
      });
      setNewAllergy('');
    }
  };

  const removeAllergy = (allergy: string) => {
    setProfile({
      ...profile,
      allergies: profile.allergies.filter(a => a !== allergy),
    });
  };

  const addCondition = () => {
    if (newCondition.trim()) {
      setProfile({
        ...profile,
        conditions: [...profile.conditions, newCondition.trim()],
      });
      setNewCondition('');
    }
  };

  const removeCondition = (condition: string) => {
    setProfile({
      ...profile,
      conditions: profile.conditions.filter(c => c !== condition),
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            Settings
          </CardTitle>
          <CardDescription>Manage your preferences and profile</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="notifications">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="notifications">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </TabsTrigger>
              <TabsTrigger value="profile">
                <User className="h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>
            </TabsList>

            <TabsContent value="notifications" className="space-y-6 pt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive medication reminders
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.enabled}
                    onCheckedChange={(checked) =>
                      updateNotificationSettings({ enabled: checked })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reminderMinutes">Reminder Time (minutes before)</Label>
                  <Input
                    id="reminderMinutes"
                    type="number"
                    value={notificationSettings.reminderMinutesBefore}
                    onChange={(e) =>
                      updateNotificationSettings({
                        reminderMinutesBefore: parseInt(e.target.value) || 0,
                      })
                    }
                    min={0}
                    max={120}
                  />
                  <p className="text-xs text-muted-foreground">
                    How many minutes before each dose to send a reminder
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Missed Dose Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Notify when you miss a dose
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.missedDoseReminder}
                    onCheckedChange={(checked) =>
                      updateNotificationSettings({ missedDoseReminder: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Refill Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Notify when medications need refilling
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.refillReminder}
                    onCheckedChange={(checked) =>
                      updateNotificationSettings({ refillReminder: checked })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="refillDays">Refill Reminder (days before)</Label>
                  <Input
                    id="refillDays"
                    type="number"
                    value={notificationSettings.refillDaysBefore}
                    onChange={(e) =>
                      updateNotificationSettings({
                        refillDaysBefore: parseInt(e.target.value) || 0,
                      })
                    }
                    min={1}
                    max={30}
                  />
                  <p className="text-xs text-muted-foreground">
                    How many days before refill date to send a reminder
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Sound</Label>
                    <p className="text-sm text-muted-foreground">
                      Play sound with notifications
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.soundEnabled}
                    onCheckedChange={(checked) =>
                      updateNotificationSettings({ soundEnabled: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Vibration</Label>
                    <p className="text-sm text-muted-foreground">
                      Vibrate with notifications
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.vibrationEnabled}
                    onCheckedChange={(checked) =>
                      updateNotificationSettings({ vibrationEnabled: checked })
                    }
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="profile" className="space-y-6 pt-4">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Your name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={profile.dateOfBirth || ''}
                      onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email || ''}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      placeholder="your@email.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={profile.phone || ''}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Allergies</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newAllergy}
                      onChange={(e) => setNewAllergy(e.target.value)}
                      placeholder="Add allergy"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
                    />
                    <Button type="button" onClick={addAllergy} size="icon">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {profile.allergies.map((allergy) => (
                      <Badge key={allergy} variant="secondary">
                        {allergy}
                        <button
                          type="button"
                          onClick={() => removeAllergy(allergy)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Medical Conditions</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newCondition}
                      onChange={(e) => setNewCondition(e.target.value)}
                      placeholder="Add condition"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCondition())}
                    />
                    <Button type="button" onClick={addCondition} size="icon">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {profile.conditions.map((condition) => (
                      <Badge key={condition} variant="secondary">
                        {condition}
                        <button
                          type="button"
                          onClick={() => removeCondition(condition)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button onClick={handleProfileSave} className="w-full">
                  Save Profile
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
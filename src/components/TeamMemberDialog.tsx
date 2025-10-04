import { useState, useEffect } from 'react';
import { TeamMember } from '../types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface TeamMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: TeamMember | null;
  onSave: (member: TeamMember) => void;
}

export function TeamMemberDialog({ open, onOpenChange, member, onSave }: TeamMemberDialogProps) {
  const [formData, setFormData] = useState<TeamMember>({
    id: '',
    name: '',
    fullName: '',
    email: '',
    mobile: '',
    status: 'regular',
    pcPassword: '',
    designation: '',
    joiningDate: '',
    weekendDays: [],
    lunchTimeHours: ''
  });

  useEffect(() => {
    if (member) {
      setFormData({
        ...member,
        weekendDays: member.weekendDays || [],
        pcPassword: member.pcPassword || '',
        designation: member.designation || '',
        joiningDate: member.joiningDate || '',
        lunchTimeHours: member.lunchTimeHours || ''
      });
    } else {
      setFormData({
        id: `member-${Date.now()}`,
        name: '',
        fullName: '',
        email: '',
        mobile: '',
        status: 'regular',
        pcPassword: '',
        designation: '',
        joiningDate: '',
        weekendDays: [],
        lunchTimeHours: ''
      });
    }
  }, [member, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleWeekendChange = (day: string, checked: boolean) => {
    const currentDays = formData.weekendDays || [];
    if (checked) {
      setFormData({ ...formData, weekendDays: [...currentDays, day] });
    } else {
      setFormData({ ...formData, weekendDays: currentDays.filter(d => d !== day) });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{member ? 'Edit Team Member' : 'Add New Team Member'}</DialogTitle>
          <DialogDescription>
            Fill in the team member details
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="additional">Additional Info</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Short Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., John D."
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g., John Doe"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="mobile">Mobile *</Label>
                  <Input
                    id="mobile"
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+1-555-0100"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="regular">Regular Team Member</SelectItem>
                      <SelectItem value="guest">Guest Developer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="designation">Designation</Label>
                  <Input
                    id="designation"
                    value={formData.designation || ''}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g., Senior Developer"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="additional" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="joiningDate">Joining Date</Label>
                  <Input
                    id="joiningDate"
                    type="date"
                    value={formData.joiningDate || ''}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="pcPassword">PC Password</Label>
                  <Input
                    id="pcPassword"
                    type="text"
                    value={formData.pcPassword || ''}
                    onChange={(e) => setFormData({ ...formData, pcPassword: e.target.value })}
                    placeholder="PC login password"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="lunchTimeHours">Lunch Time Hours</Label>
                <Input
                  id="lunchTimeHours"
                  value={formData.lunchTimeHours || ''}
                  onChange={(e) => setFormData({ ...formData, lunchTimeHours: e.target.value })}
                  placeholder="e.g., 1-2 PM or 12:30-1:30 PM"
                />
              </div>

              <div>
                <Label className="mb-3 block">Weekend Days</Label>
                <div className="space-y-2">
                  {['Friday', 'Saturday', 'Sunday'].map((day) => (
                    <div key={day} className="flex items-center space-x-2">
                      <Checkbox
                        id={`weekend-${day}`}
                        checked={(formData.weekendDays || []).includes(day)}
                        onCheckedChange={(checked) => handleWeekendChange(day, checked as boolean)}
                      />
                      <label
                        htmlFor={`weekend-${day}`}
                        className="text-sm cursor-pointer"
                      >
                        {day}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {member ? 'Update' : 'Add'} Member
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
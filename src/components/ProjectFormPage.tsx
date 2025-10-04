import { useState, useEffect } from 'react';
import { Project, Phase, SubTask, TeamMember } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';

interface ProjectFormPageProps {
  project: Project | null;
  teamMembers: TeamMember[];
  onSave: (project: Project) => void;
  onCancel: () => void;
}

const phaseTypes = ['R&D', 'UI/UX', 'Frontend', 'Backend', 'AI', 'Deploy', 'Testing', 'Other'];

export function ProjectFormPage({ project, teamMembers, onSave, onCancel }: ProjectFormPageProps) {
  const [formData, setFormData] = useState<Project>({
    id: '',
    name: '',
    phases: [],
    createdDate: new Date().toISOString().split('T')[0],
    status: 'active',
    videoMeetingLink: '',
    quotationLink: '',
    remarks: ''
  });

  useEffect(() => {
    if (project) {
      setFormData(project);
    }
  }, [project]);

  const handleAddPhase = () => {
    const newPhase: Phase = {
      id: `phase-${Date.now()}`,
      name: 'R&D',
      basePrice: 0,
      status: 'not-started',
      subTasks: [{
        id: `st-${Date.now()}`,
        name: 'Main Task',
        assignedDeveloperId: teamMembers[0]?.id || '',
        amount: 0
      }]
    };
    setFormData({ ...formData, phases: [...formData.phases, newPhase] });
  };

  const handleRemovePhase = (phaseId: string) => {
    setFormData({ ...formData, phases: formData.phases.filter(p => p.id !== phaseId) });
  };

  const handlePhaseChange = (phaseId: string, field: keyof Phase, value: any) => {
    setFormData({
      ...formData,
      phases: formData.phases.map(p => 
        p.id === phaseId ? { ...p, [field]: value } : p
      )
    });
  };

  const handleAddSubTask = (phaseId: string) => {
    setFormData({
      ...formData,
      phases: formData.phases.map(p => {
        if (p.id === phaseId) {
          return {
            ...p,
            subTasks: [...p.subTasks, {
              id: `st-${Date.now()}`,
              name: '',
              assignedDeveloperId: teamMembers[0]?.id || '',
              amount: 0
            }]
          };
        }
        return p;
      })
    });
  };

  const handleRemoveSubTask = (phaseId: string, subTaskId: string) => {
    setFormData({
      ...formData,
      phases: formData.phases.map(p => {
        if (p.id === phaseId) {
          return {
            ...p,
            subTasks: p.subTasks.filter(st => st.id !== subTaskId)
          };
        }
        return p;
      })
    });
  };

  const handleSubTaskChange = (phaseId: string, subTaskId: string, field: keyof SubTask, value: any) => {
    setFormData({
      ...formData,
      phases: formData.phases.map(p => {
        if (p.id === phaseId) {
          return {
            ...p,
            subTasks: p.subTasks.map(st => 
              st.id === subTaskId 
                ? { ...st, [field]: field === 'amount' ? parseFloat(value) || 0 : value }
                : st
            )
          };
        }
        return p;
      })
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id) {
      formData.id = `proj-${Date.now()}`;
    }
    onSave(formData);
  };

  const calculateTotalBudget = () => {
    return formData.phases.reduce((sum, phase) => {
      const phaseTotal = phase.subTasks.reduce((taskSum, task) => taskSum + task.amount, 0);
      return sum + phaseTotal;
    }, 0);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Projects
            </Button>
            <div>
              <h1>{project ? 'Edit Project' : 'New Project'}</h1>
              {formData.name && (
                <p className="text-muted-foreground">
                  Total Budget: ${calculateTotalBudget().toLocaleString()}
                </p>
              )}
            </div>
          </div>
          <Button type="submit">
            <Save className="w-4 h-4 mr-2" />
            Save Project
          </Button>
        </div>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Project Information</CardTitle>
            <CardDescription>Basic details about the project</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Enter project name"
                />
              </div>
              <div>
                <Label htmlFor="projectStatus">Project Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                >
                  <SelectTrigger id="projectStatus">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="videoLink">Video Meeting Link</Label>
                <Input
                  id="videoLink"
                  type="url"
                  value={formData.videoMeetingLink}
                  onChange={(e) => setFormData({ ...formData, videoMeetingLink: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <Label htmlFor="quotationLink">Quotation Link</Label>
                <Input
                  id="quotationLink"
                  type="url"
                  value={formData.quotationLink}
                  onChange={(e) => setFormData({ ...formData, quotationLink: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                placeholder="Add any notes or special requirements..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Phases */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Project Phases</CardTitle>
                <CardDescription>Define phases and assign tasks to team members</CardDescription>
              </div>
              <Button type="button" onClick={handleAddPhase} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Phase
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {formData.phases.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No phases added yet. Click "Add Phase" to get started.
              </div>
            ) : (
              formData.phases.map((phase, phaseIndex) => (
                <div key={phase.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3>Phase {phaseIndex + 1}</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemovePhase(phase.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Phase Type</Label>
                      <Select
                        value={phase.name}
                        onValueChange={(value) => handlePhaseChange(phase.id, 'name', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {phaseTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Status</Label>
                      <Select
                        value={phase.status}
                        onValueChange={(value) => handlePhaseChange(phase.id, 'status', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not-started">Not Started</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="offer-sent">Offer Sent</SelectItem>
                          <SelectItem value="paused">Paused</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Start Date</Label>
                      <Input
                        type="date"
                        value={phase.startDate || ''}
                        onChange={(e) => handlePhaseChange(phase.id, 'startDate', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>End Date</Label>
                      <Input
                        type="date"
                        value={phase.endDate || ''}
                        onChange={(e) => handlePhaseChange(phase.id, 'endDate', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Estimated Days</Label>
                      <Input
                        type="number"
                        value={phase.estimatedDays || ''}
                        onChange={(e) => handlePhaseChange(phase.id, 'estimatedDays', parseInt(e.target.value) || undefined)}
                        placeholder="e.g., 30"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label>Sub-tasks & Developer Assignments</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddSubTask(phase.id)}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Sub-task
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {phase.subTasks.map((subTask, subTaskIndex) => (
                        <div key={subTask.id} className="flex gap-3 items-end">
                          <div className="flex-1">
                            <Label>Task Name</Label>
                            <Input
                              value={subTask.name}
                              onChange={(e) => handleSubTaskChange(phase.id, subTask.id, 'name', e.target.value)}
                              placeholder="Task description"
                            />
                          </div>
                          <div className="flex-1">
                            <Label>Assigned Developer</Label>
                            <Select
                              value={subTask.assignedDeveloperId}
                              onValueChange={(value) => handleSubTaskChange(phase.id, subTask.id, 'assignedDeveloperId', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {teamMembers.map((member) => (
                                  <SelectItem key={member.id} value={member.id}>
                                    {member.name} ({member.id})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="w-32">
                            <Label>Amount ($)</Label>
                            <Input
                              type="number"
                              value={subTask.amount}
                              onChange={(e) => handleSubTaskChange(phase.id, subTask.id, 'amount', e.target.value)}
                              placeholder="0"
                            />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveSubTask(phase.id, subTask.id)}
                            disabled={phase.subTasks.length === 1}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2 text-sm text-muted-foreground text-right">
                      Phase Total: ${phase.subTasks.reduce((sum, st) => sum + st.amount, 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Save Button Bottom */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">
            <Save className="w-4 h-4 mr-2" />
            Save Project
          </Button>
        </div>
      </form>
    </div>
  );
}

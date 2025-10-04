import { useState, useMemo } from 'react';
import { TeamMember } from '../types';
import { Button } from './ui/button';
import { Plus, Edit, Trash2, Mail, Phone, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { TeamMemberDialog } from './TeamMemberDialog';
import { Badge } from './ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface TeamMembersPageProps {
  teamMembers: TeamMember[];
  onAddMember: (member: TeamMember) => void;
  onUpdateMember: (member: TeamMember) => void;
  onDeleteMember: (memberId: string) => void;
}

export function TeamMembersPage({ teamMembers, onAddMember, onUpdateMember, onDeleteMember }: TeamMembersPageProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null);

  const { regularMembers, guestMembers } = useMemo(() => {
    const regular = teamMembers.filter(m => m.status === 'regular');
    const guest = teamMembers.filter(m => m.status === 'guest');
    return { regularMembers: regular, guestMembers: guest };
  }, [teamMembers]);

  const handleAddNew = () => {
    setEditingMember(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (member: TeamMember) => {
    setEditingMember(member);
    setIsDialogOpen(true);
  };

  const handleSave = (member: TeamMember) => {
    if (editingMember) {
      onUpdateMember(member);
    } else {
      onAddMember(member);
    }
    setIsDialogOpen(false);
    setEditingMember(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingMember) {
      onDeleteMember(deletingMember.id);
      setDeletingMember(null);
    }
  };

  const MemberCard = ({ member }: { member: TeamMember }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                {member.name}
                <span className="text-sm text-muted-foreground">#{member.id}</span>
              </CardTitle>
              <CardDescription>
                {member.fullName}
                {member.designation && (
                  <>
                    <span className="mx-2">•</span>
                    {member.designation}
                  </>
                )}
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => handleEdit(member)}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeletingMember(member)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <a href={`mailto:${member.email}`} className="text-blue-600 hover:underline">
            {member.email}
          </a>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="w-4 h-4 text-muted-foreground" />
          <span>{member.mobile}</span>
        </div>
        {member.joiningDate && (
          <div className="text-sm text-muted-foreground">
            Joined: {new Date(member.joiningDate).toLocaleDateString()}
          </div>
        )}
        {member.weekendDays && member.weekendDays.length > 0 && (
          <div className="text-sm text-muted-foreground">
            Weekend: {member.weekendDays.join(', ')}
          </div>
        )}
        {member.lunchTimeHours && (
          <div className="text-sm text-muted-foreground">
            Lunch: {member.lunchTimeHours}
          </div>
        )}
        {member.pcPassword && member.status === 'regular' && (
          <div className="text-sm text-muted-foreground">
            PC: {member.pcPassword}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Team Members</h1>
          <p className="text-muted-foreground">
            {regularMembers.length} regular member{regularMembers.length !== 1 ? 's' : ''} • {guestMembers.length} guest{guestMembers.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      {teamMembers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No team members yet. Add your first team member to get started.</p>
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Member
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Regular Members */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h2>Regular Team Members</h2>
              <Badge variant="secondary">{regularMembers.length}</Badge>
            </div>
            {regularMembers.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No regular team members
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {regularMembers.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))}
              </div>
            )}
          </div>

          {/* Guest Members */}
          {guestMembers.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h2>Guest Developers</h2>
                <Badge variant="outline">{guestMembers.length}</Badge>
                <span className="text-sm text-muted-foreground">(Project-based)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {guestMembers.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add/Edit Dialog */}
      <TeamMemberDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        member={editingMember}
        onSave={handleSave}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingMember} onOpenChange={(open) => !open && setDeletingMember(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingMember?.name}" (ID: {deletingMember?.id})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

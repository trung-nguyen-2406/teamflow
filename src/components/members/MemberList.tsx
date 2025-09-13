// src/components/members/MemberList.tsx
import React from 'react';
import type { Member } from '../../types';

interface MemberListProps {
  members: Member[];
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

export const MemberList: React.FC<MemberListProps> = ({ members, onEdit, onDelete }) => (
  <div>
    <ul>
      {members.map(member => (
        <li key={member.id} className="flex items-center gap-2">
          <span>{member.name}</span>
          <button onClick={() => onEdit(member)}>Edit</button>
          <button onClick={() => onDelete(member.id)}>Delete</button>
        </li>
      ))}
    </ul>
  </div>
);

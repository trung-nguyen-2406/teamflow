// src/components/members/MemberForm.tsx
import React, { useState } from 'react';
import type { Member } from '../../types';

interface MemberFormProps {
  initial?: Partial<Member>;
  onSubmit: (member: Partial<Member>) => void;
  onCancel: () => void;
}

export const MemberForm: React.FC<MemberFormProps> = ({ initial = {}, onSubmit, onCancel }) => {
  const [name, setName] = useState(initial.name || '');
  const [email, setEmail] = useState(initial.email || '');

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        onSubmit({ ...initial, name, email });
      }}
      className="space-y-4"
    >
      <div>
        <label>Name</label>
        <input value={name} onChange={e => setName(e.target.value)} required className="border px-2 py-1" />
      </div>
      <div>
        <label>Email</label>
        <input value={email} onChange={e => setEmail(e.target.value)} className="border px-2 py-1" />
      </div>
      <div className="flex gap-2">
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

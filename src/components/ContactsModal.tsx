import React, { useState } from 'react';
import { X, UserPlus, Phone, User, Tag } from 'lucide-react';
import { ContactItem } from '../types/jarvis';

interface ContactsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddContact: (contact: Omit<ContactItem, 'id' | 'avatarColor'>) => void;
}

export const ContactsModal: React.FC<ContactsModalProps> = ({
  isOpen,
  onClose,
  onAddContact,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    onAddContact({
      name: name.trim(),
      phone: phone.trim(),
      relation: relation.trim() || 'Stark Associate',
    });

    setName('');
    setPhone('');
    setRelation('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/40 bg-[#071324] p-6 shadow-2xl text-cyan-100">
        <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-cyan-400" />
            <h3 className="font-mono text-sm font-bold tracking-wide text-cyan-200">
              Add Stark Verified Contact
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-cyan-400/60 hover:text-cyan-200 hover:bg-cyan-950/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-mono text-cyan-300 mb-1">Contact Name</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-2.5 text-cyan-400/50" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tony Stark, Rahul Sharma..."
                className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl pl-9 pr-3 py-2 text-xs text-cyan-100 placeholder-cyan-500/40 font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-cyan-300 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-2.5 text-cyan-400/50" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91-98765-43210 or +1-212-555-0100"
                className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl pl-9 pr-3 py-2 text-xs text-cyan-100 placeholder-cyan-500/40 font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-cyan-300 mb-1">Tag / Relationship</label>
            <div className="relative">
              <Tag className="w-4 h-4 absolute left-3 top-2.5 text-cyan-400/50" />
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="e.g. Avionics Engineer, Friend, Home..."
                className="w-full bg-cyan-950/40 border border-cyan-500/30 rounded-xl pl-9 pr-3 py-2 text-xs text-cyan-100 placeholder-cyan-500/40 font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-mono text-cyan-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-mono text-xs font-bold hover:bg-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)] transition-all"
            >
              Save Contact
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

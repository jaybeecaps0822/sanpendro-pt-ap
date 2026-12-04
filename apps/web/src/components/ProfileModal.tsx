import React, { FormEvent, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../lib/auth';
import { Icon } from './Icons';
import { useToast } from './Toast';

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileModal({
  user,
  onClose,
  onSaved,
}: {
  user: User;
  onClose: () => void;
  onSaved: (updated: User) => void;
}) {
  const toast = useToast();
  const [fullName, setFullName] = useState(user.fullName ?? '');
  const [studentFacultyId, setStudentFacultyId] = useState(user.studentFacultyId ?? '');
  const [age, setAge] = useState<string>(user.age != null ? String(user.age) : '');
  const [birthday, setBirthday] = useState(user.birthday ?? '');
  const [contactNumber, setContactNumber] = useState(user.contactNumber ?? '');
  const [email, setEmail] = useState(user.email ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function handleBirthdayChange(val: string) {
    setBirthday(val);
    if (val) {
      const dob = new Date(`${val}T00:00:00`);
      if (!Number.isNaN(dob.getTime())) {
        const computed = Math.floor((Date.now() - dob.getTime()) / (365.2425 * 86400000));
        if (computed >= 0 && computed <= 130) setAge(String(computed));
      }
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err: any) {
      setError(err?.message ?? 'Could not process image');
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const updated = await api<User>('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          studentFacultyId,
          age: age === '' ? null : Number(age),
          birthday: birthday || null,
          contactNumber,
          email,
          avatarUrl,
        }),
      });
      onSaved({ ...user, ...updated });
      toast('Profile updated successfully.');
      onClose();
    } catch (err: any) {
      setError(err?.message ?? 'Could not update profile');
    } finally {
      setBusy(false);
    }
  }

  const initials = `${user?.firstName?.[0] ?? 'A'}${user?.lastName?.[0] ?? 'P'}`;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white p-6 text-apex-navy shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="profile-modal-title" className="font-display text-xl font-semibold">
              Profile Configuration
            </h3>
            <p className="mt-1 text-[10px] text-slate-500">
              Customize your profile picture and personal account details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile settings"
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-apex-navy"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl bg-apex-wash p-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName || 'Profile picture'}
              className="h-16 w-16 rounded-full object-cover ring-2 ring-apex-teal"
            />
          ) : (
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-apex-teal text-lg font-bold text-white ring-2 ring-white">
              {initials}
            </div>
          )}
          <div className="flex-1 space-y-2">
            <div className="text-xs font-bold text-apex-navy">Profile Picture</div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="apex-btn-primary cursor-pointer px-4 py-1.5 text-[10px]">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl(null)}
                  className="apex-btn-ghost px-3 py-1.5 text-[10px] text-rose-600"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="apex-label">Full Name *</span>
            <input
              required
              minLength={2}
              className="apex-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. AJ Reyes"
            />
          </label>
          <label className="block">
            <span className="apex-label">School ID Number</span>
            <input
              className="apex-input"
              value={studentFacultyId}
              onChange={(e) => setStudentFacultyId(e.target.value)}
              placeholder="e.g. 2021-00123"
            />
          </label>
          <label className="block">
            <span className="apex-label">Contact Number</span>
            <input
              type="tel"
              className="apex-input"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="e.g. +63 912 345 6789"
            />
          </label>
          <label className="block">
            <span className="apex-label">Birthday</span>
            <input
              type="date"
              className="apex-input"
              value={birthday}
              onChange={(e) => handleBirthdayChange(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="apex-label">Age</span>
            <input
              type="number"
              min={0}
              max={130}
              step={1}
              className="apex-input"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="apex-label">Email Address *</span>
            <input
              type="email"
              required
              className="apex-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@sanpedro.edu.ph"
            />
          </label>
        </div>

        {error && (
          <div role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="apex-btn-ghost px-4 py-2 text-xs">
            Cancel
          </button>
          <button disabled={busy} className="apex-btn-primary px-5 py-2 text-xs disabled:opacity-50">
            {busy ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

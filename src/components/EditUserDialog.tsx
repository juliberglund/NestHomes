import { useState } from 'react';
import { X } from 'lucide-react';
import { User } from '../App';
import { Group, Role } from '../permissions';

interface EditUserDialogProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (user: User) => void;
  onDelete?: () => void;
  roles: Role[];
  groups: Group[];
}

export function EditUserDialog({ user, isOpen, onClose, onUpdate, onDelete, roles, groups }: EditUserDialogProps) {
  const [initials, setInitials] = useState(user.initials);
  const [fullName, setFullName] = useState(user.fullName);
  const [allergies, setAllergies] = useState(user.allergies || '');
  const [medicationTimes, setMedicationTimes] = useState(user.medicationTimes || '');
  const [roleIds, setRoleIds] = useState<string[]>(user.roleIds || []);
  const [groupIds, setGroupIds] = useState<string[]>(user.groupIds || []);

  if (!isOpen) return null;

  const toggleRole = (id: string) => {
    setRoleIds(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const toggleGroup = (id: string) => {
    setGroupIds(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!initials.trim()) {
      alert('Initialer är obligatoriskt');
      return;
    }

    if (initials.trim().length > 3) {
      alert('Initialer kan vara max 3 tecken');
      return;
    }

    if (!fullName.trim()) {
      alert('Fullständigt namn är obligatoriskt');
      return;
    }

    const updatedUser: User = {
      ...user,
      initials: initials.trim().toUpperCase(),
      fullName: fullName.trim(),
      allergies: allergies.trim() || undefined,
      medicationTimes: medicationTimes.trim() || undefined,
      roleIds,
      groupIds
    };

    onUpdate(updatedUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-0 max-w-md mx-auto">
      <div className="bg-white rounded-t-3xl w-full max-h-[85vh] flex flex-col animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-900">Redigera brukare</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-slate-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto min-h-0">
          <div className="p-5 space-y-5 pb-32">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Initialer <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={initials}
                  onChange={(e) => setInitials(e.target.value.slice(0, 3).toUpperCase())}
                  placeholder="t.ex. N, AA, MHA"
                  maxLength={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base uppercase"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Fullständigt namn <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="t.ex. Nicklas"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Allergier
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="t.ex. Laktosintolerant, Pollen"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Tider för läkemedel
              </label>
              <input
                type="text"
                value={medicationTimes}
                onChange={(e) => setMedicationTimes(e.target.value)}
                placeholder="t.ex. 08:00, 12:00, 18:00"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-slate-700">
                  Roller
                </label>
                <span className="text-xs text-slate-500">{roleIds.length} valda</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {roles.map(role => (
                  <label
                    key={role.id}
                    className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl cursor-pointer hover:border-blue-400"
                  >
                    <input
                      type="checkbox"
                      checked={roleIds.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{role.name}</p>
                      <p className="text-xs text-slate-500">ID: {role.id}</p>
                    </div>
                  </label>
                ))}
                {roles.length === 0 && (
                  <p className="text-sm text-slate-500">Inga roller skapade i Firestore.</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-semibold text-slate-700">
                  Grupper (paket med roller)
                </label>
                <span className="text-xs text-slate-500">{groupIds.length} valda</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {groups.map(group => (
                  <label
                    key={group.id}
                    className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl cursor-pointer hover:border-blue-400"
                  >
                    <input
                      type="checkbox"
                      checked={groupIds.includes(group.id)}
                      onChange={() => toggleGroup(group.id)}
                      className="w-4 h-4 text-blue-600 rounded border-slate-300"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{group.name}</p>
                      <p className="text-xs text-slate-500">ID: {group.id}</p>
                    </div>
                  </label>
                ))}
                {groups.length === 0 && (
                  <p className="text-sm text-slate-500">Inga grupper skapade i Firestore.</p>
                )}
              </div>
            </div>
          </div>
        </form>

        <div className="p-5 border-t border-slate-200 space-y-3 bg-white flex-shrink-0 pb-24">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all active:scale-95"
            >
              Radera brukare
            </button>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold rounded-xl transition-all active:scale-95"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all active:scale-95"
            >
              Spara ändringar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

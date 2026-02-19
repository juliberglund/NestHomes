import { useState } from 'react';
import { X, Info } from 'lucide-react';
import { User } from '../App';
import { Group, Role } from '../permissions';

interface AddUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (user: User) => void;
  roles: Role[];
  groups: Group[];
}

export function AddUserDialog({ isOpen, onClose, onAdd, roles, groups }: AddUserDialogProps) {
  const [initials, setInitials] = useState('');
  const [fullName, setFullName] = useState('');
  const [allergies, setAllergies] = useState('');
  const [medicationTimes, setMedicationTimes] = useState('');
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [groupIds, setGroupIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const resetForm = () => {
    setInitials('');
    setFullName('');
    setAllergies('');
    setMedicationTimes('');
    setRoleIds([]);
    setGroupIds([]);
  };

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

    const newUser: User = {
      id: `user-${Date.now()}`,
      initials: initials.trim().toUpperCase(),
      fullName: fullName.trim(),
      allergies: allergies.trim() || undefined,
      medicationTimes: medicationTimes.trim() || undefined,
      roleIds,
      groupIds
    };

    onAdd(newUser);
    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-0 max-w-md mx-auto">
      <div className="bg-white rounded-t-3xl w-full max-h-[85vh] flex flex-col animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-900">Lägg till ny brukare</h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-slate-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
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
                  autoFocus
                />
                <p className="text-xs text-slate-500 mt-1">Max 3 tecken</p>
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
              <p className="text-xs text-slate-500 mt-1">
                Ange flera allergier separerade med kommatecken (valfritt)
              </p>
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
              <p className="text-xs text-slate-500 mt-1">
                Ange tider separerade med kommatecken (valfritt)
              </p>
            </div>

            <div className="flex gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <Info size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-900">
                <strong>Tips:</strong> Allergier och medicintider är valfria fält som kan hjälpa personalen att snabbt se viktig information om brukaren.
              </p>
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
        </div>

        <div className="p-5 border-t border-slate-200 flex gap-3 flex-shrink-0 bg-white pb-24">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold rounded-xl transition-all active:scale-95"
          >
            Avbryt
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all active:scale-95"
          >
            Lägg till brukare
          </button>
        </div>
      </div>
    </div>
  );
}

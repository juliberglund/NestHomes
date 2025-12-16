import { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { User, Activity } from '../App';

interface AddActivityDialogProps {
  isOpen: boolean;
  users: User[];
  onClose: () => void;
  onAdd: (activity: Activity) => void;
}

const WEEKDAYS = [
  { value: 1, label: 'Måndag' },
  { value: 2, label: 'Tisdag' },
  { value: 3, label: 'Onsdag' },
  { value: 4, label: 'Torsdag' },
  { value: 5, label: 'Fredag' },
  { value: 6, label: 'Lördag' },
  { value: 0, label: 'Söndag' }
];

export function AddActivityDialog({ isOpen, users, onClose, onAdd }: AddActivityDialogProps) {
  const [userId, setUserId] = useState('');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([1]); // Default to Monday
  const [specificDate, setSpecificDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [isRecurring, setIsRecurring] = useState(true);
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(15);
  const [showUserPicker, setShowUserPicker] = useState(false);

  if (!isOpen) return null;

  const hasUsers = users.length > 0;
  const resetForm = () => {
    setUserId('');
    setTitle('');
    setTime('');
    setSelectedWeekdays([1]);
    setSpecificDate('');
    setInstructions('');
    setIsRecurring(true);
    setReminderMinutesBefore(15);
    setShowUserPicker(false);
  };

  const toggleWeekday = (day: number) => {
    if (selectedWeekdays.includes(day)) {
      const newDays = selectedWeekdays.filter(d => d !== day);
      // Keep at least one day selected
      if (newDays.length > 0) {
        setSelectedWeekdays(newDays);
      }
    } else {
      setSelectedWeekdays([...selectedWeekdays, day]);
    }
  };

  const handleSubmit = () => {
    if (!userId) {
      alert('Välj en brukare');
      return;
    }

    if (!title.trim()) {
      alert('Titel är obligatoriskt');
      return;
    }

    if (!time) {
      alert('Tid är obligatoriskt');
      return;
    }

    if (!isRecurring && !specificDate) {
      alert('Välj ett specifikt datum för engångsaktiviteten');
      return;
    }

    if (isRecurring && selectedWeekdays.length === 0) {
      alert('Välj minst en veckodag');
      return;
    }

    if (!instructions.trim()) {
      alert('Instruktioner är obligatoriskt');
      return;
    }

    const newActivity: Activity = {
      id: `activity-${Date.now()}`,
      userId,
      title: title.trim(),
      time,
      instructions: instructions.trim(),
      isRecurring,
      reminderMinutesBefore,
      ...(isRecurring 
        ? { weekdays: selectedWeekdays }
        : { specificDate }
      )
    };

    onAdd(newActivity);
    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const selectedUser = users.find(u => u.id === userId);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-0 max-w-md mx-auto">
      <div className="bg-white rounded-t-3xl w-full max-h-[85vh] flex flex-col animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-900">Lägg till ny aktivitet</h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-slate-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="p-5 space-y-5 pb-32">
            {/* User Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Brukare <span className="text-red-500">*</span>
              </label>
              <div className="relative overflow-visible">
                <button
                  type="button"
                  onClick={() => hasUsers && setShowUserPicker(!showUserPicker)}
                  disabled={!hasUsers}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 text-base text-left flex items-center justify-between ${
                    hasUsers
                      ? 'border-slate-300 focus:ring-blue-500'
                      : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span className={selectedUser ? 'text-slate-900' : 'text-slate-400'}>
                    {selectedUser ? `${selectedUser.initials} - ${selectedUser.fullName}` : 'Välj brukare...'}
                  </span>
                  <ChevronDown size={20} className="text-slate-600" />
                </button>
                {!hasUsers && (
                  <p className="text-sm text-amber-600 mt-2">
                    Lägg till en brukare i Admin först.
                  </p>
                )}
                {showUserPicker && hasUsers && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-300 rounded-lg shadow-lg max-h-60 overflow-y-auto z-20">
                    {users.map(user => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          setUserId(user.id);
                          setShowUserPicker(false);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                      >
                        <span className="text-slate-900">{user.initials} - {user.fullName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Title and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Titel <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="t.ex. Städning"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tid <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                />
              </div>
            </div>

            {/* Reminder */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Påminnelse (minuter innan)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={reminderMinutesBefore}
                  onChange={(e) => setReminderMinutesBefore(Math.max(0, Math.min(120, parseInt(e.target.value) || 0)))}
                  min="0"
                  max="120"
                  className="w-20 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                />
                <p className="text-sm text-slate-600">
                  Påminnelse kommer {reminderMinutesBefore} minuter före aktiviteten
                </p>
              </div>
            </div>

            {/* Recurring Toggle */}
            <label className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="mt-0.5 w-5 h-5 rounded border-slate-300 text-blue-500 focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex-1">
                <p className="font-semibold text-slate-900 mb-1">Återkommande aktivitet</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isRecurring 
                    ? 'Aktiviteten upprepas varje vecka på valda dagar'
                    : 'Aktiviteten sker endast en gång och raderas automatiskt efter datumet'}
                </p>
              </div>
            </label>

            {/* Weekdays or Specific Date */}
            {isRecurring ? (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Veckodagar <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {WEEKDAYS.map(day => {
                    const isSelected = selectedWeekdays.includes(day.value);
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleWeekday(day.value)}
                        className={`py-3 px-4 rounded-lg border-2 font-medium transition-all active:scale-95 ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-slate-300 text-slate-700'
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Välj en eller flera dagar för återkommande aktivitet
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Datum <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={specificDate}
                  onChange={(e) => setSpecificDate(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Aktiviteten raderas automatiskt efter detta datum
                </p>
              </div>
            )}

            {/* Instructions */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Detaljerade instruktioner <span className="text-red-500">*</span>
              </label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Beskriv exakt hur personalen ska genomföra uppgiften..."
                rows={6}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base resize-none"
              />
              <p className="text-xs text-slate-500 mt-1">
                Dessa instruktioner visas när personalen klickar på aktiviteten
              </p>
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
            Lägg till aktivitet
          </button>
        </div>
      </div>
    </div>
  );
}

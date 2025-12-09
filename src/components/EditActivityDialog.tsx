import { useState } from 'react';
import { X } from 'lucide-react';
import { Activity } from '../App';

interface EditActivityDialogProps {
  activity: Activity;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (activity: Activity) => void;
  onDelete?: () => void;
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

export function EditActivityDialog({ activity, isOpen, onClose, onUpdate, onDelete }: EditActivityDialogProps) {
  const [title, setTitle] = useState(activity.title);
  const [time, setTime] = useState(activity.time);
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>(
    activity.weekdays || (activity.weekday !== undefined ? [activity.weekday] : [1])
  );
  const [specificDate, setSpecificDate] = useState(activity.specificDate || '');
  const [instructions, setInstructions] = useState(activity.instructions);
  const [isRecurring, setIsRecurring] = useState(activity.isRecurring);
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(activity.reminderMinutesBefore || 15);

  if (!isOpen) return null;

  const toggleWeekday = (day: number) => {
    if (selectedWeekdays.includes(day)) {
      const newDays = selectedWeekdays.filter(d => d !== day);
      if (newDays.length > 0) {
        setSelectedWeekdays(newDays);
      }
    } else {
      setSelectedWeekdays([...selectedWeekdays, day]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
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

    if (!instructions.trim()) {
      alert('Instruktioner är obligatoriskt');
      return;
    }

    const updatedActivity: Activity = {
      ...activity,
      title: title.trim(),
      time,
      instructions: instructions.trim(),
      isRecurring,
      reminderMinutesBefore,
      ...(isRecurring 
        ? { weekdays: selectedWeekdays, specificDate: undefined }
        : { specificDate, weekdays: undefined }
      )
    };

    onUpdate(updatedActivity);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 p-0 max-w-md mx-auto">
      <div className="bg-white rounded-t-3xl w-full max-h-[85vh] flex flex-col animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-slate-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-900">Redigera aktivitet</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-slate-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto min-h-0">
          <div className="p-5 space-y-5 pb-32">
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
              Radera aktivitet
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
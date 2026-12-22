import type { SetValues } from '@/store/types';

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const formatDecimal = (value: number) => String(value).replace('.', ',');

export const formatSet = ({ kg, reps }: SetValues, unit = ' kg') =>
  kg ? `${formatDecimal(kg)}${unit} × ${reps}` : `${reps} reps`;

export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const formatSets = (sets: SetValues[]) => {
  const [first] = sets;
  if (sets.some((set) => set.kg !== first.kg)) {
    return sets.map(({ kg, reps }) => `${formatDecimal(kg)} × ${reps}`).join(' · ');
  }
  if (sets.some((set) => set.reps !== first.reps)) {
    return `${sets.map((set) => set.reps).join(' · ')} reps`;
  }
  const count = plural(sets.length, 'série', 'séries');
  return first.reps ? `${count} de ${first.reps}` : count;
};

export const formatNumber = (value: number) =>
  String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const formatVolume = (kg: number) => `${formatNumber(kg)} kg`;

export const formatTotal = (volume: number, sets: number) =>
  volume > 0 ? formatVolume(volume) : plural(sets, 'série', 'séries');

export const formatDuration = (seconds: number) => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
};

export const formatSummary = (workout: { durationSeconds: number; volume: number; sets: number }) =>
  [
    formatDuration(workout.durationSeconds),
    workout.volume > 0 && formatVolume(workout.volume),
    plural(workout.sets, 'série', 'séries'),
  ]
    .filter(Boolean)
    .join(' · ');

export const formatRestTime = (total: number) => {
  if (!total) return 'desligado';
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (!seconds) return `${minutes}min`;
  if (!minutes) return `${seconds}s`;
  return `${minutes}min ${seconds}s`;
};

export const formatClock = (total: number) => {
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = twoDigits(total % 60);
  return hours ? `${hours}:${twoDigits(minutes)}:${seconds}` : `${minutes}:${seconds}`;
};

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export const formatDayMonth = (iso: string) => {
  const date = new Date(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
};

export const formatShortDate = (iso: string) => {
  const year = new Date(iso).getFullYear();
  return year === new Date().getFullYear() ? formatDayMonth(iso) : `${formatDayMonth(iso)} ${year}`;
};

export const formatShortMonth = (iso: string) => capitalize(MONTHS[new Date(iso).getMonth()]);

const yearIfNotCurrent = (date: Date) =>
  date.getFullYear() === new Date().getFullYear() ? undefined : ('numeric' as const);

export const formatMonth = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString('pt-PT', { month: 'long', year: yearIfNotCurrent(date) });
};

export const formatWeekday = (iso: string) => {
  const date = new Date(iso);
  const [weekday] = date.toLocaleDateString('pt-PT', { weekday: 'long' }).split('-');
  return `${capitalize(weekday)}, ${date.getDate()}`;
};

export const formatLongDate = (iso: string) => {
  const date = new Date(iso);
  return capitalize(
    date.toLocaleDateString('pt-PT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: yearIfNotCurrent(date),
    })
  );
};

export const formatTimeAgo = (iso: string) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'Agora mesmo';
  if (minutes < 60) return `Há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Há ${plural(days, 'dia', 'dias')}`;
  return formatShortDate(iso);
};

export const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

import type { SetValues } from '@/store/types';

export const formatDecimal = (value: number) => String(value).replace('.', ',');

export const formatSet = ({ kg, reps }: SetValues, unit = ' kg') =>
  kg ? `${formatDecimal(kg)}${unit} × ${reps}` : `${reps} reps`;

export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const formatNumber = (value: number) =>
  String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const formatVolume = (kg: number) => `${formatNumber(kg)} kg`;

export const formatDuration = (seconds: number) => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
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

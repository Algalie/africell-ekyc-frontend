import { MONTHS } from '../constants/data';

export const getDaysInMonth = (month: string, year: string): string[] => {
  if (!month || !year) return [];
  const monthIndex = MONTHS.indexOf(month);
  if (monthIndex === -1) return [];
  const days = new Date(parseInt(year), monthIndex + 1, 0).getDate();
  return Array.from({ length: days }, (_, i) => (i + 1).toString());
};

export const getYears = (): string[] => {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: 100 }, (_, i) => (currentYear - i).toString());
};

export const formatDate = (day: string, month: string, year: string): string => {
  const monthIndex = MONTHS.indexOf(month) + 1;
  return `${day.padStart(2, '0')}/${monthIndex.toString().padStart(2, '0')}/${year}`;
};

export const validateRequired = (fields: { [key: string]: string }): string[] => {
  return Object.entries(fields)
    .filter(([_, value]) => !value || value.trim() === '')
    .map(([key]) => key);
};
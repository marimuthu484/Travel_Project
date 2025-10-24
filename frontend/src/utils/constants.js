// Application constants
export const VEHICLE_TYPES = [
  { value: 'car', label: 'Car' },
  { value: 'auto', label: 'Auto' },
  { value: 'van', label: 'Van' }
];

export const BOOKING_STATUS = {
  REQUESTED: 'REQUESTED',
  BROADCASTED: 'BROADCASTED',
  ACCEPTED: 'ACCEPTED',
  CONFIRMED: 'CONFIRMED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  RATED: 'RATED',
  CANCELLED: 'CANCELLED'
};

export const STATUS_COLORS = {
  REQUESTED: '#FFA500',
  BROADCASTED: '#4169E1',
  ACCEPTED: '#32CD32',
  CONFIRMED: '#228B22',
  IN_PROGRESS: '#1E90FF',
  COMPLETED: '#008000',
  RATED: '#FFD700',
  CANCELLED: '#DC143C'
};

export const ROLE_ROUTES = {
  user: '/user',
  driver: '/driver',
  admin: '/admin'
};

export const DATE_FORMAT = 'MMM dd, yyyy hh:mm a';

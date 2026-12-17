import { useState } from 'react';
import { AVATAR_URL, getInitials } from '../data/initialData';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10 text-sm',
  md: 'w-14 h-14 text-lg',
  lg: 'w-16 h-16 text-xl',
};

export function Avatar({ name, size = 'sm' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full bg-surface-container flex items-center justify-center overflow-hidden shrink-0 font-headline font-bold text-primary`}
    >
      {failed ? (
        <span aria-hidden="true">{getInitials(name)}</span>
      ) : (
        <img
          src={AVATAR_URL}
          alt={`${name} profile`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
}

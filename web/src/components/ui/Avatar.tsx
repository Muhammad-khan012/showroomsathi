import * as React from 'react';

export interface AvatarProps {
  src?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar = ({ src, name, size = 'md', className = '' }: AvatarProps) => {
  const sizes: Record<string, string> = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' };
  const initials = name ? name.split(' ').map((n) => n[0]).join('').toUpperCase() : '?';

  return (
    <div className={`relative flex-shrink-0 ${sizes[size]} rounded-full bg-gray-200 flex items-center justify-center overflow-hidden ${className}`}>
      {src ? <img src={src} alt={name || 'Avatar'} className="w-full h-full object-cover" /> : initials}
      <span className="absolute -right-1 -bottom-1 w-2.5 h-2.5 rounded-full bg-[#16A34A] border-2 border-white"></span>
    </div>
  );
};

export default Avatar;

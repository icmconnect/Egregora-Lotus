import React, { useState } from 'react';

interface PremiumIconProps {
  url: string;
  fallbackIcon: React.ReactNode;
  alt: string;
  className?: string;
}

export const PremiumIcon: React.FC<PremiumIconProps> = ({ url, fallbackIcon, alt, className }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <>{fallbackIcon}</>;
  }

  return (
    <img
      src={url}
      alt={alt}
      className={className || "w-6 h-6 object-contain"}
      onError={() => setHasError(true)}
    />
  );
};

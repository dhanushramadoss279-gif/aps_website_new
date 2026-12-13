import { Link } from 'react-router-dom';

export default function Logo({ variant = 'horizontal', className = '' }: { variant?: 'horizontal' | 'stacked'; className?: string }) {
  return (
    <Link to="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label="APS Fabrication – Home">
      {variant === 'horizontal' ? (
        <img src="/images/aps-logo-horizontal.png" alt="APS Fabrication – Artisans of Precision Steel" width={623} height={150} className="h-11 w-auto sm:h-12 lg:h-[52px]" />
      ) : (
        <img src="/images/aps-logo.png" alt="APS Fabrication – Artisans of Precision Steel" width={280} height={226} className="h-24 w-auto" />
      )}
    </Link>
  );
}

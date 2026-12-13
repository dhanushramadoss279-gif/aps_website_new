import type { ReactNode } from 'react';

export default function SectionHeading({
  eyebrow,
  title,
  highlight,
  after = '',
  sub,
  center = true,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  after?: string;
  sub?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={center ? 'mx-auto mb-8 max-w-2xl text-center' : 'mb-6'}>
      <p className={`eyebrow flex items-center gap-3 ${center ? 'justify-center' : ''}`}>
        {center && <span className="h-px w-10 bg-sky-700/50 sm:w-16" />}
        {eyebrow}
        <span className="h-px w-10 bg-sky-700/50 sm:w-16" />
      </p>
      <h2 className="h-section mt-2">
        {title} {highlight && <span className="text-sky">{highlight}</span>} {after}
      </h2>
      {sub && <p className="mt-3 text-sm text-ink-muted sm:text-base">{sub}</p>}
    </div>
  );
}

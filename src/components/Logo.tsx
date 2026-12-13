/** App mark: a speech bubble with a voice wave. Same artwork as the app icon. */
export function Logo({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="72 136 368 300" aria-hidden className={className}>
      <path
        d="M112 136h288a40 40 0 0 1 40 40v152a40 40 0 0 1-40 40H236l-84 68v-68h-40a40 40 0 0 1-40-40V176a40 40 0 0 1 40-40z"
        fill="var(--accent)"
      />
      <g fill="var(--on-accent)">
        <rect x="166" y="228" width="28" height="48" rx="14" />
        <rect x="214" y="198" width="28" height="108" rx="14" />
        <rect x="262" y="178" width="28" height="148" rx="14" />
        <rect x="310" y="214" width="28" height="76" rx="14" />
      </g>
    </svg>
  );
}

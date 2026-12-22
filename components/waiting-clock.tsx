export default function WaitingClock({ className = "size-10" }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${className}`}>
      <img src="/waiting-clock.gif" width={40} height={40} alt="Waiting for result" className="h-full w-full object-contain motion-reduce:hidden" />
      <img src="/waiting-clock.png" width={40} height={40} alt="Waiting for result" className="hidden h-full w-full object-contain motion-reduce:block" />
    </span>
  );
}

export default function PlayBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-background" />
      <div className="aurora absolute inset-0 opacity-90" />
      <div className="grid-lines absolute inset-0 opacity-50" />
      <div className="absolute -right-24 top-10 h-72 w-72 animate-float rounded-full bg-primary/25 blur-3xl" />
      <div className="absolute -left-20 bottom-0 h-64 w-64 animate-float-slow rounded-full bg-accent/20 blur-3xl" />
    </div>
  );
}
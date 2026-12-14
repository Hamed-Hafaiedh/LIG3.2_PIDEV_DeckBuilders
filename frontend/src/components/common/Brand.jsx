const Brand = ({ compact = false }) => (
  <div className="flex items-center gap-2 font-extrabold tracking-tight">
    <img src="/logo-mark.svg" alt="" className="size-9" aria-hidden="true" />
    {!compact && (
      <span className="text-xl text-white">
        Dev<span className="text-accent">OnDeck</span>
      </span>
    )}
  </div>
);

export default Brand;

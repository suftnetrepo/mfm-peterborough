export function GiveHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="bg-gradient-to-b from-indigo to-indigo-deep text-white text-center py-16 px-6">
      <div className="max-w-[640px] mx-auto">
        <div className="eyebrow text-[#EADCF8] mb-3.5">Giving</div>
        <h1 className="text-[42px] leading-[1.1] text-white">{title}</h1>
        {description && <p className="text-[17px] text-[#E0D3F5] mt-3">{description}</p>}
      </div>
    </header>
  );
}

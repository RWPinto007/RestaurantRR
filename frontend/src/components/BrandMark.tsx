import Image from 'next/image';

export default function BrandMark({ large = false, showImage = true }: { large?: boolean; showImage?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      {showImage && (
        <div className={`relative overflow-hidden rounded-full ${large ? 'h-44 w-44' : 'h-16 w-16'}`}>
          <Image
            src="/images/burger-classic.jpg"
            alt="Tio Waldner's Burger"
            fill
            className="object-cover"
            sizes={large ? '176px' : '64px'}
          />
        </div>
      )}
      <p className={`mt-4 text-center font-display tracking-[0.18em] text-[#e6c15a] ${large ? 'text-3xl' : 'text-sm'}`}>
        TIO WALDNER&apos;S
      </p>
      <p className="text-[10px] tracking-[0.45em] text-[#e6c15a]">BURGER</p>
    </div>
  );
}

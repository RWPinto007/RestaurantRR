import Image from 'next/image';
import Link from 'next/link';
import BrandMark from '../components/BrandMark';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center px-8 pb-12 pt-16 text-center">
      <div className="relative h-64 w-full">
        <Image
          src="/images/burger-classic.jpg"
          alt="Cheeseburger Tio Waldner's"
          fill
          priority
          className="object-contain"
          sizes="360px"
        />
      </div>
      <div className="mt-2">
        <BrandMark showImage={false} large />
      </div>
      <h1 className="mt-14 font-serif text-4xl italic leading-tight">
        Experimente
        <br />
        já!
      </h1>
      <p className="mt-4 max-w-xs text-sm text-neutral-400">
        O burger que sai do grelhador para a tua mesa.
      </p>
      <Link
        href="/menu"
        aria-label="Entrar no menu"
        className="mt-10 flex h-14 w-14 items-center justify-center rounded-full border border-white/30 text-2xl"
      >
        →
      </Link>
    </div>
  );
}

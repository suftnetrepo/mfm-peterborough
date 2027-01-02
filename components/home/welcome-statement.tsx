import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export function WelcomeStatement() {
  return (
    <section className="bg-[#FAF8F5] py-16 px-8 overflow-hidden">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-12 items-center">

        {/* Left — text */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-[2px] bg-gold" />
            <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-gold-deep font-medium">
              You&apos;re welcome here
            </span>
          </div>

          <h2 className="font-display text-[38px] font-semibold text-ink leading-[1.1] mb-3">
            A very warm welcome
          </h2>
          <div className="w-8 h-[2px] bg-gold mb-6" />

          <p className="text-[15px] text-ink-soft leading-[1.85] mb-7 max-w-[460px]">
            We are a group of ordinary people who believe that church is a great place to make
            friends and experience God together. We are a family who believe that church should
            not only be great fun but also a place where lives are radically transformed.
          </p>

          <Link href="/new-here"
            className="inline-flex items-center gap-2 text-indigo font-semibold text-[14.5px] hover:text-indigo-deep transition-colors">
            Visitor information <ArrowRight size={16} />
          </Link>
        </div>

        {/* Right — overlapping photos + dot pattern */}
        <div className="relative h-[340px] lg:h-[380px]">

          {/* Purple dot pattern — top right */}
          <div className="absolute top-0 right-0 grid grid-cols-5 gap-[7px] opacity-40 pointer-events-none z-0">
            {Array.from({ length: 25 }).map((_, i) => (
              <div key={i} className="w-[5px] h-[5px] rounded-full bg-indigo" />
            ))}
          </div>

          {/* Large background photo — crop positions keep faces whole and clear of the front photo */}
          <div className="absolute top-4 left-4 right-14 bottom-16 rounded-2xl overflow-hidden shadow-lg z-10">
            <Image
              src="/images/welcome-large.jpg"
              alt="Church members greeting one another in the hall"
              fill
              sizes="480px"
              className="object-cover object-[right_-56px_bottom_0px] min-[375px]:object-[right_-34px_bottom_0px] min-[390px]:object-[right_-56px_bottom_0px] min-[410px]:object-[right_-34px_bottom_0px] min-[450px]:object-[50%_58%] lg:object-[50%_100%]"
            />
          </div>

          {/* Smaller foreground photo — crop positions fall between people, not through faces */}
          <div className="absolute bottom-0 right-0 w-[55%] h-[52%] rounded-2xl overflow-hidden shadow-xl z-20 border-4 border-white">
            <Image
              src="/images/welcome-small.jpg"
              alt="Singers in white dresses and yellow hats on stage"
              fill
              sizes="280px"
              className="object-cover object-[59%_40%] min-[420px]:object-[20%_40%] min-[480px]:object-[100%_40%]"
            />
          </div>

          {/* Soft cream blob — decorative */}
          <div className="absolute -right-6 bottom-10 w-24 h-24 rounded-full opacity-50 z-0"
            style={{ background: '#E8DFF5' }} />
        </div>

      </div>
    </section>
  );
}

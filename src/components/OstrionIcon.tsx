import Image from 'next/image';

export default function OstrionIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <Image
      src="/Ostrion Icon.png"
      alt="Ostrion"
      width={2500}
      height={2500}
      quality={100}
      className={className}
      priority
    />
  );
}

import Image from "next/image";

// The demo frames set the crop. Keep their pointer and drag gestures uninterrupted.
export function DemoImage({ name, alt = "" }: { name: string; alt?: string }) {
  return (
    <span className="relative block size-full overflow-hidden">
      <Image
        src={`/images/${name}.webp`}
        alt={alt}
        fill
        unoptimized
        draggable={false}
        className="pointer-events-none object-cover saturate-[.86] select-none"
      />
    </span>
  );
}

import Image from "next/image";

export default function SideDescription() {
  return (
    <div>
      <Image
        src="/images/side-descriptions.png"
        alt="Choose a side"
        width={800}
        height={400}
        className="w-full h-auto"
        priority
      />
    </div>
  );
}

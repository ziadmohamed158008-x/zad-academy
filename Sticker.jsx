import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";

export default function Sticker({ src, alt = "", size = "h-20 w-20", rotate = 0, float = true, className = "", duration = 6 }) {
  return (
    <motion.div
      animate={float ? { y: [0, -7, 0] } : undefined}
      transition={float ? { duration, repeat: Infinity, ease: "easeInOut" } : undefined}
      className={`pointer-events-none shrink-0 ${className}`}
      aria-hidden
    >
      <Image
        src={src}
        alt={alt}
        fittingType="fit"
        className={`${size} object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.35)]`}
        style={{ transform: `rotate(${rotate}deg)` }}
      />
    </motion.div>
  );
}
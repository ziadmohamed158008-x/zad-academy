import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";

// كل صفحة ليها استيكر ثابت مبني على عنوانها — نفس الاستيكر كل مرة تفتحها
const PICKS = [
  STICKERS.books, STICKERS.smart, STICKERS.practice, STICKERS.keepGoing,
  STICKERS.bravo, STICKERS.future, STICKERS.easyEnglish, STICKERS.dreamBig,
  STICKERS.clock, STICKERS.youCan, STICKERS.studyHard, STICKERS.noImpossible,
  STICKERS.star || STICKERS.badge,
];

function pickFor(title = "") {
  let sum = 0;
  for (let i = 0; i < String(title).length; i += 1) sum += String(title).charCodeAt(i);
  return PICKS[sum % PICKS.length];
}

export default function PageHeader({ title, description, action, sticker }) {
  const src = sticker === null ? null : sticker || pickFor(title);
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {src && <Sticker src={src} size="h-14 w-14" rotate={-6} float={false} />}
        <div>
          <h1 className="font-heading text-2xl font-extrabold md:text-3xl">{title}</h1>
          {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
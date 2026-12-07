import { Zap } from "lucide-react";

const QUICK = [
  "إزاي أشترك في كورس؟",
  "إزاي أفتح درس جديد؟",
  "إيه مواعيد حصص السنتر؟",
  "إزاي أشحن محفظتي؟",
  "إيه نظام الامتحانات والمحاولات؟",
  "إزاي أشتري كتاب من ZAD STORE؟",
  "إزاي أستخدم النقاط والمكافآت؟",
  "إزاي ولي أمري يتابع نتايجي؟",
];

export default function QuickReplies({ onPick }) {
  return (
    <div>
      <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
        <Zap className="h-3.5 w-3.5 text-accent" /> ردود سريعة — دوس على السؤال وهيتكتب لك
      </p>
      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((text) => (
          <button
            key={text}
            type="button"
            onClick={() => onPick(text)}
            className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-[11px] font-semibold transition hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
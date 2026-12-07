import { useRef } from "react";
import { Camera, Check, Loader2, UserRound, X } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function LookPicker({ looks = [], currentId, photoUrl, busy, onPick, onClear, onUpload, onRemovePhoto }) {
  const inputRef = useRef(null);

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="font-heading text-sm font-extrabold">اختار شكلك / صورتك</p>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        اختار أفاتار من اللي الإدارة رفعته، أو ارفع صورتك من الجهاز — واختيارك بيظهر كأيقونة حسابك في كل الصفحات.
      </p>

      <div className="mt-3 flex items-center gap-2">
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-primary/40 bg-primary/10">
          {photoUrl ? (
            <Image src={photoUrl} alt="صورتي" fittingType="fill" className="h-full w-full object-cover" />
          ) : (
            <UserRound className="h-6 w-6 text-primary" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground ${busy ? "opacity-60" : ""}`}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />} ارفع صورتك
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
                if (inputRef.current) inputRef.current.value = "";
              }}
            />
          </label>
          <p className="mt-1 text-[10px] text-muted-foreground">صورة حتى ٢ ميجابايت</p>
        </div>
      </div>

      {photoUrl && (
        <button onClick={onRemovePhoto} disabled={busy} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-destructive disabled:opacity-60">
          <X className="h-3 w-3" /> شيل صورتي وارجع للأفاتار
        </button>
      )}

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-bold text-muted-foreground">أفاتارات جاهزة ({looks.length})</p>
        {currentId && (
          <button onClick={onClear} disabled={busy} className="inline-flex items-center gap-1 text-[10px] font-bold text-muted-foreground disabled:opacity-60">
            <X className="h-3 w-3" /> إلغاء الاختيار
          </button>
        )}
      </div>

      {looks.length === 0 ? (
        <p className="mt-2 rounded-xl border border-dashed border-border px-3 py-5 text-center text-[11px] text-muted-foreground">
          الإدارة لسه مضافتش أفاتارات.
        </p>
      ) : (
        <div className="mt-2 grid grid-cols-4 gap-2">
          {looks.map((look) => {
            const active = look.id === currentId;
            return (
              <button
                key={look.id}
                onClick={() => onPick(look)}
                disabled={busy}
                title={look.name}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 transition disabled:opacity-60 ${active ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50"}`}
              >
                <Image src={look.image_url} alt={look.name} fittingType="fill" className="h-full w-full object-cover" />
                {active && (
                  <span className="absolute bottom-1 left-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
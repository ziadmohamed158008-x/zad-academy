import { useEffect, useState } from "react";
import { Loader2, Coins, Flame, Sparkles, Zap } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import AvatarCharacter from "@/components/avatar/AvatarCharacter";
import AvatarShop from "@/components/avatar/AvatarShop";
import ChampionsPanel from "@/components/avatar/ChampionsPanel";
import LookPicker from "@/components/avatar/LookPicker";
import { api, updateProfile } from "@/lib/session";
import { uploadAvatar } from "@/lib/upload";
import notify from "@/lib/toast";

export default function PortalAvatar() {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => api("zadPortal", "avatar_get", {}).then(setState);

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const buy = async (item) => {
    setBusy(true);
    try {
      const res = await api("zadPortal", "avatar_buy", { item_id: item.id });
      setState((prev) => ({ ...prev, ...res }));
      notify.success(`اتفتح: ${item.name}`, "العنصر بقى في شخصيتك واتخصمت نقاطه.");
    } catch (err) {
      notify.error("مش قادر أفتح العنصر", err.message);
    } finally {
      setBusy(false);
    }
  };

  const setGender = async (gender) => {
    setBusy(true);
    try {
      const res = await api("zadPortal", "avatar_gender", { gender });
      setState((prev) => ({ ...prev, ...res }));
      notify.success("تم الحفظ", gender === "female" ? "شخصيتك بقت أنثى" : "شخصيتك بقت ذكر");
    } catch (err) {
      notify.error("مش قادر أغيّر النوع", err.message);
    } finally {
      setBusy(false);
    }
  };

  const pickLook = async (look) => {
    setBusy(true);
    try {
      const res = await api("zadPortal", "avatar_look", { look_id: look.id });
      setState((prev) => ({ ...prev, ...res }));
      updateProfile({ avatar_look_id: res.look_id, avatar_look_url: res.look_url });
      notify.success(`اخترت: ${look.name}`, "بقى ده شكل أيقونة حسابك.");
    } catch (err) {
      notify.error("مش قادر أختار الأفاتار", err.message);
    } finally {
      setBusy(false);
    }
  };

  const clearLook = async () => {
    setBusy(true);
    try {
      const res = await api("zadPortal", "avatar_look", { look_id: "" });
      setState((prev) => ({ ...prev, ...res }));
      updateProfile({ avatar_look_id: "", avatar_look_url: "" });
    } catch (err) {
      notify.error("مش قادر ألغي الاختيار", err.message);
    } finally {
      setBusy(false);
    }
  };

  const uploadPhoto = async (file) => {
    if (!String(file.type || "").startsWith("image/")) {
      notify.error("الملف لازم يكون صورة", "اختار صورة من جهازك");
      return;
    }
    setBusy(true);
    try {
      const photo_url = await uploadAvatar(file);
      await api("zadPortal", "account.set_photo", { photo_url });
      setState((prev) => ({ ...prev, photo_url }));
      updateProfile({ photo_url });
      notify.success("تم رفع صورتك", "بقت أيقونة حسابك في كل الصفحات.");
    } catch (err) {
      notify.error("مش قادر أرفع الصورة", err.message);
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async () => {
    setBusy(true);
    try {
      await api("zadPortal", "account.set_photo", { photo_url: "" });
      setState((prev) => ({ ...prev, photo_url: "" }));
      updateProfile({ photo_url: "" });
    } catch (err) {
      notify.error("مش قادر أشيل الصورة", err.message);
    } finally {
      setBusy(false);
    }
  };

  const equip = async ({ category, item_id }) => {
    setBusy(true);
    try {
      const res = await api("zadPortal", "avatar_equip", { category, item_id });
      setState((prev) => ({ ...prev, ...res }));
    } catch (err) {
      notify.error("مش قادر أغيّر العنصر", err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>;

  const equippedItems = (state?.items || []).filter((item) => Object.values(state?.equipped || {}).includes(item.id));

  return (
    <div>
      <PageHeader
        title="ZAD AVATAR — شخصيتي"
        description="شخصيتك بتكبر معاك: كل نشاط بيجيب نقاط، والنقاط بتفتح ملابس وإكسسوارات وألقاب"
      />

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-3">
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <AvatarCharacter
              items={equippedItems}
              name={state?.name}
              title={state?.title}
              gender={state?.gender || "male"}
              level={`${state?.level?.icon || "⭐"} ${state?.level?.name || "مبتدئ"}`}
            />

            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {[
                { value: "male", label: "ذكر 👦" },
                { value: "female", label: "أنثى 👧" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setGender(option.value)}
                  disabled={busy || state?.read_only}
                  className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition disabled:opacity-60 ${
                    (state?.gender || "male") === option.value
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-border bg-background/50 text-muted-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { icon: Sparkles, value: state?.xp ?? 0, label: "XP خبرة" },
                { icon: Coins, value: state?.points ?? 0, label: "رصيد النقاط" },
                { icon: Flame, value: state?.streak_days ?? 0, label: "أيام التزام" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-border/70 bg-background/40 px-1.5 py-2">
                  <stat.icon className="mx-auto mb-1 h-3.5 w-3.5 text-accent" />
                  <p className="font-heading text-xs font-extrabold">{stat.value}</p>
                  <p className="text-[9px] text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                <span className="inline-flex items-center gap-1 text-primary">
                  <Zap className="h-3 w-3" /> {state?.level?.name}
                </span>
                <span className="text-muted-foreground">
                  {state?.next_level ? `${state.remaining} نقطة للمستوى ${state.next_level.name}` : "أعلى مستوى 🎉"}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${state?.percent || 0}%` }} />
              </div>
            </div>

            {state?.title && (
              <p className="mt-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-center text-[11px] font-bold text-violet-300">
                لقبك: {state.title}
              </p>
            )}
          </div>

          <LookPicker
            looks={state?.looks || []}
            currentId={state?.look_id}
            photoUrl={state?.photo_url}
            busy={busy || !!state?.read_only}
            onPick={pickLook}
            onClear={clearLook}
            onUpload={uploadPhoto}
            onRemovePhoto={removePhoto}
          />

          <ChampionsPanel weekly={state?.weekly_champions} gradeTop={state?.grade_top} badges={state?.badges} />
        </div>

        <AvatarShop state={state} busy={busy || !!state?.read_only} onBuy={buy} onEquip={equip} />
      </div>
    </div>
  );
}
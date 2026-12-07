import { useId } from "react";

const CLOTH = {
  blue: ["#7cb3f7", "#2f6fd0", "#1f4f9c"],
  emerald: ["#5fdcb4", "#0f9d76", "#0a6f55"],
  amber: ["#ffd071", "#e0952b", "#a9681a"],
  violet: ["#bda4ff", "#7c4ddb", "#5b31a8"],
  rose: ["#ff9fb0", "#e0416a", "#a82449"],
};

const RING = {
  blue: { ring: "ring-primary/45", bg: "from-primary/25", stroke: "#60a5fa" },
  emerald: { ring: "ring-emerald-500/45", bg: "from-emerald-500/25", stroke: "#34d399" },
  amber: { ring: "ring-amber-500/45", bg: "from-amber-500/25", stroke: "#fbbf24" },
  violet: { ring: "ring-violet-500/45", bg: "from-violet-500/25", stroke: "#a78bfa" },
  rose: { ring: "ring-rose-500/45", bg: "from-rose-500/25", stroke: "#fb7185" },
};

const SKIN = {
  male: ["#f8dcc0", "#eec19c", "#cf9a72"],
  female: ["#fde6d2", "#f5cbb0", "#d99f7c"],
};

// شخصية ZAD — رسم متجهي واقعي: ملامح وظلال وشعر وملابس وعناصر مرسومة
export default function AvatarCharacter({ items = [], name = "", title = "", level = "مبتدئ", size = "lg", gender = "male" }) {
  const uid = useId().replace(/[:]/g, "");
  const id = (key) => `${key}-${uid}`;
  const bySlot = {};
  items.forEach((item) => {
    bySlot[item.category] = item;
  });

  const outfit = bySlot.outfit;
  const hat = bySlot.hat;
  const accessory = bySlot.accessory;
  const pet = bySlot.pet;
  const frame = bySlot.frame;

  const female = gender === "female";
  const cloth = CLOTH[outfit?.color] || CLOTH.blue;
  const skin = SKIN[female ? "female" : "male"];
  const ringCls = frame ? RING[frame.color] || RING.blue : null;
  const stage = size === "sm" ? "h-24 w-24" : "h-44 w-44";

  const hairStyle = female ? "long" : "short";
  const glasses = accessory && /🕶|👓/.test(accessory.emoji || "");
  const headphones = accessory && /🎧/.test(accessory.emoji || "");
  const crown = hat && /👑/.test(hat.emoji || "");
  const grad = hat && /🎓/.test(hat.emoji || "");
  const cap = hat && !crown && !grad;
  const cat = pet && /🐱|🐈/.test(pet.emoji || "");
  const owl = pet && /🦉/.test(pet.emoji || "");

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative grid place-items-center ${stage}`}>
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-br via-card to-accent/20 ring-2 ${
            ringCls ? `${ringCls.ring} ${ringCls.bg}` : "ring-border from-primary/20"
          }`}
        />
        <svg viewBox="0 0 200 200" className="relative h-full w-full">
          <defs>
            <linearGradient id={id("skin")} x1="0.2" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor={skin[0]} />
              <stop offset="58%" stopColor={skin[1]} />
              <stop offset="100%" stopColor={skin[2]} />
            </linearGradient>
            <linearGradient id={id("skinShade")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c4a2d" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#7c4a2d" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={id("cloth")} x1="0.15" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor={cloth[0]} />
              <stop offset="52%" stopColor={cloth[1]} />
              <stop offset="100%" stopColor={cloth[2]} />
            </linearGradient>
            <linearGradient id={id("hair")} x1="0.2" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="#584049" />
              <stop offset="45%" stopColor="#33232c" />
              <stop offset="100%" stopColor="#1b131a" />
            </linearGradient>
            <linearGradient id={id("iris")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7a5a3c" />
              <stop offset="100%" stopColor="#3a2718" />
            </linearGradient>
            <radialGradient id={id("blush")}>
              <stop offset="0%" stopColor="#ef7f7f" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ef7f7f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={id("shadow")}>
              <stop offset="0%" stopColor="#000" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={id("gold")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe9a8" />
              <stop offset="50%" stopColor="#f0b73c" />
              <stop offset="100%" stopColor="#b97c12" />
            </linearGradient>
            <radialGradient id={id("glow")}>
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* أرضية وظل */}
          <ellipse cx="100" cy="184" rx="56" ry="11" fill={`url(#${id("shadow")})`} />

          {/* شعر خلفي */}
          {female && <path d="M61 76c-6 30-3 55 4 76 8-4 13-16 13-33V94h44v25c0 17 5 29 13 33 7-21 10-46 4-76z" fill={`url(#${id("hair")})`} />}

          {/* الجسم والملابس */}
          <path
            d={
              female
                ? "M100 118c20 0 33 11 38 29l9 38H53l9-38c5-18 18-29 38-29z"
                : "M100 118c23 0 38 13 43 33l6 34H51l6-34c5-20 20-33 43-33z"
            }
            fill={`url(#${id("cloth")})`}
          />
          {/* أكمام وظلال */}
          <path d="M62 143c-6 8-9 20-11 42h13l5-34z" fill="#000" opacity="0.14" />
          <path d="M138 143c6 8 9 20 11 42h-13l-5-34z" fill="#fff" opacity="0.12" />
          <path d="M100 124v56" stroke="#000" strokeOpacity="0.10" strokeWidth="1.6" />
          {/* ياقة */}
          <path d="M86 118l14 16 14-16-6-3-8 6-8-6z" fill="#fff" opacity="0.9" />
          <path d={female ? "M88 121c4 8 20 8 24 0-8 4-16 4-24 0z" : "M100 136v44"} fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="1.6" />
          {!female && [142, 152, 162, 172].map((y) => (
            <circle key={y} cx="108" cy={y} r="1.5" fill="#fff" opacity="0.55" />
          ))}

          {/* الرقبة */}
          <path d="M88 100h24v14c0 9-24 9-24 0z" fill={skin[1]} />
          <path d="M88 108c7 5 17 5 24 0v6c-7 6-17 6-24 0z" fill={skin[2]} opacity="0.55" />

          {/* الأذنان */}
          <ellipse cx="65" cy="78" rx="5.6" ry="8.4" fill={skin[1]} />
          <ellipse cx="135" cy="78" rx="5.6" ry="8.4" fill={skin[1]} />
          <ellipse cx="65" cy="78" rx="2" ry="4" fill={skin[2]} opacity="0.6" />
          <ellipse cx="135" cy="78" rx="2" ry="4" fill={skin[2]} opacity="0.6" />

          {/* الوجه */}
          <path
            d="M100 38c19 0 33 13 33 34 0 24-14 42-33 42S67 96 67 72c0-21 14-34 33-34z"
            fill={`url(#${id("skin")})`}
          />
          <path d="M67 66c2 26 15 44 33 48-19 0-33-18-33-42z" fill={`url(#${id("skinShade")})`} />
          <ellipse cx="86" cy="58" rx="15" ry="19" fill="#fff" opacity="0.16" />
          <ellipse cx="100" cy="104" rx="13" ry="6" fill="#fff" opacity="0.1" />

          {/* الشعر الأمامي */}
          {hairStyle === "short" ? (
            <>
              <path d="M66 72c0-23 14-36 34-36s34 13 34 36c-4-14-11-20-22-21-6 10-21 13-33 9-6 2-10 6-13 12z" fill={`url(#${id("hair")})`} />
              <path d="M74 57c7-9 16-13 26-13-12 5-20 11-23 21z" fill="#fff" opacity="0.08" />
            </>
          ) : (
            <>
              <path d="M64 74c0-25 15-39 36-39s36 14 36 39c-5-15-12-22-24-24-5 12-22 16-35 11-5 3-9 7-13 13z" fill={`url(#${id("hair")})`} />
              <path d="M70 82c-5 14-4 30 2 44-9-14-11-31-2-44z" fill={`url(#${id("hair")})`} />
              <path d="M130 82c5 14 4 30-2 44 9-14 11-31 2-44z" fill={`url(#${id("hair")})`} />
              <path d="M74 55c8-9 17-12 27-12-13 5-21 11-24 20z" fill="#fff" opacity="0.09" />
            </>
          )}

          {/* الحواجب */}
          <path d="M79 66c4-3.5 11-3.5 14 0" stroke="#3a2830" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M107 66c3-3.5 10-3.5 14 0" stroke="#3a2830" strokeWidth="2.6" strokeLinecap="round" fill="none" />

          {/* العيون */}
          <ellipse cx="87" cy="77" rx="6.6" ry="5.6" fill="#fdfdfd" />
          <ellipse cx="113" cy="77" rx="6.6" ry="5.6" fill="#fdfdfd" />
          <circle cx="87.5" cy="77.4" r="3.5" fill={`url(#${id("iris")})`} />
          <circle cx="112.5" cy="77.4" r="3.5" fill={`url(#${id("iris")})`} />
          <circle cx="87.5" cy="77.4" r="1.5" fill="#12100f" />
          <circle cx="112.5" cy="77.4" r="1.5" fill="#12100f" />
          <circle cx="86.2" cy="76" r="1.15" fill="#fff" />
          <circle cx="111.2" cy="76" r="1.15" fill="#fff" />
          <path d="M80.2 77.6c2.2-3.6 10.4-4.2 12.9 0" stroke="#2a2027" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M106.9 77.6c2.6-4 10.7-3.4 12.9 0" stroke="#2a2027" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M81 84c3 2 8 2 11 0" stroke="#a9765a" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.55" />
          <path d="M108 84c3 2 8 2 11 0" stroke="#a9765a" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.55" />

          {/* الأنف */}
          <path d="M100 80c-2 5-3.4 8 .8 9.6" stroke={skin[2]} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <ellipse cx="94.6" cy="90.4" rx="1.7" ry="1" fill={skin[2]} opacity="0.8" />
          <ellipse cx="105.4" cy="90.4" rx="1.7" ry="1" fill={skin[2]} opacity="0.8" />

          {/* الفم */}
          {female ? (
            <>
              <path d="M92 96c4-3.6 12-3.6 16 0-3.4 5.4-12.6 5.4-16 0z" fill="#d4566a" />
              <path d="M94.4 96.4c3.4-1.6 7.8-1.6 11.2 0-3.4 1.4-7.8 1.4-11.2 0z" fill="#fff" opacity="0.35" />
            </>
          ) : (
            <>
              <path d="M91 96c4 4.4 14 4.4 18 0-4 2.4-14 2.4-18 0z" fill="#b0455a" />
              <path d="M91 96c4 3.6 14 3.6 18 0" stroke="#8f3446" strokeWidth="1.2" fill="none" />
            </>
          )}
          <ellipse cx="78" cy="89" rx="7.5" ry="4.6" fill={`url(#${id("blush")})`} />
          <ellipse cx="122" cy="89" rx="7.5" ry="4.6" fill={`url(#${id("blush")})`} />

          {/* النظارة */}
          {glasses && (
            <g stroke="#1f2937" strokeWidth="2.2" fill="none" opacity="0.92">
              <rect x="78" y="70" width="18" height="14" rx="6" fill="#9ec7ea" fillOpacity="0.22" />
              <rect x="104" y="70" width="18" height="14" rx="6" fill="#9ec7ea" fillOpacity="0.22" />
              <path d="M96 76h8" />
              <path d="M78 75h-6" />
              <path d="M122 75h6" />
            </g>
          )}
          {/* سماعات */}
          {headphones && (
            <g>
              <path d="M67 74c0-20 15-33 33-33s33 13 33 33" stroke={cloth[1]} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.9" />
              <rect x="58" y="72" width="12" height="20" rx="6" fill={cloth[2]} />
              <rect x="130" y="72" width="12" height="20" rx="6" fill={cloth[2]} />
            </g>
          )}

          {/* القبعات */}
          {crown && (
            <g>
              <path d="M70 44l10 12 20-18 20 18 10-12-3 20H73z" fill={`url(#${id("gold")})`} stroke="#a9760f" strokeWidth="1" />
              <circle cx="70" cy="44" r="2.6" fill="#ffe9a8" />
              <circle cx="100" cy="36" r="2.8" fill="#ffe9a8" />
              <circle cx="130" cy="44" r="2.6" fill="#ffe9a8" />
            </g>
          )}
          {grad && (
            <g>
              <path d="M64 48l36-14 36 14-36 14z" fill="#312a55" />
              <path d="M100 62v14" stroke="#f5c451" strokeWidth="2" />
              <path d="M70 54v10c0 6 14 10 30 10s30-4 30-10V54l-30 11z" fill="#2a2349" />
              <circle cx="100" cy="80" r="3" fill="#f5c451" />
            </g>
          )}
          {cap && (
            <g>
              <path d="M68 60c0-14 14-24 32-24s32 10 32 24c0 5-64 5-64 0z" fill={cloth[1]} />
              <path d="M128 58c8 0 14 3 14 7-8 2-14 0-14-7z" fill={cloth[2]} />
              <circle cx="100" cy="37" r="3" fill={cloth[0]} />
            </g>
          )}

          {/* الحيوان الأليف */}
          {cat && (
            <g>
              <ellipse cx="44" cy="168" rx="17" ry="13" fill="#6d5b8e" />
              <circle cx="44" cy="151" r="11" fill="#7b679f" />
              <path d="M35 144l-2-9 9 5z" fill="#7b679f" />
              <path d="M53 144l2-9-9 5z" fill="#7b679f" />
              <circle cx="40" cy="150" r="1.6" fill="#20182b" />
              <circle cx="48" cy="150" r="1.6" fill="#20182b" />
              <path d="M41 155c2 1.6 5 1.6 6 0" stroke="#20182b" strokeWidth="1.1" fill="none" />
              <path d="M61 168c6-4 10-2 12 2" stroke="#6d5b8e" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            </g>
          )}
          {owl && (
            <g>
              <ellipse cx="44" cy="163" rx="15" ry="17" fill="#b98b4a" />
              <ellipse cx="38" cy="155" rx="5" ry="6" fill="#f7efdc" />
              <ellipse cx="50" cy="155" rx="5" ry="6" fill="#f7efdc" />
              <circle cx="38" cy="155" r="2.2" fill="#20182b" />
              <circle cx="50" cy="155" r="2.2" fill="#20182b" />
              <path d="M44 160l4 5-8 0z" fill="#e0a53c" />
              <path d="M35 142l3-6 4 6z" fill="#b98b4a" />
              <path d="M53 142l-3-6-4 6z" fill="#b98b4a" />
              <path d="M37 174l3 6M51 174l-3 6" stroke="#e0a53c" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}

          {/* إطار الشخصية */}
          {frame && (
            <g opacity="0.95">
              <circle cx="100" cy="100" r="88" fill="none" stroke={ringCls.stroke} strokeWidth="2.4" strokeDasharray={/🔥/.test(frame.emoji || "") ? "2 8" : "0"} opacity="0.8" />
              {/✨/.test(frame.emoji || "") &&
                [[22, 60], [176, 74], [40, 140], [164, 148]].map(([x, y], i) => (
                  <path key={i} d={`M${x} ${y - 5}l1.7 3.4 3.6.5-2.6 2.5.6 3.7-3.3-1.8-3.3 1.8.6-3.7-2.6-2.5 3.6-.5z`} fill="#fbbf24" opacity="0.9" />
                ))}
              <circle cx="100" cy="100" r="76" fill={`url(#${id("glow")})`} opacity="0.25" />
            </g>
          )}
        </svg>

        {title && (
          <span className="absolute -bottom-1 rounded-full bg-card px-2 py-0.5 text-[10px] font-bold ring-1 ring-border">
            {title}
          </span>
        )}
      </div>
      <div className="text-center">
        <p className="font-heading text-sm font-extrabold">{name || "طالب ZAD"}</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">
          {level}
          {outfit ? ` • ${outfit.name}` : ""}
        </p>
      </div>
    </div>
  );
}
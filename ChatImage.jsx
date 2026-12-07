import { useEffect, useState } from "react";
import { FileImage, Loader2 } from "lucide-react";
import { fileSignedUrl } from "@/lib/upload";

// صور الشات محفوظة بشكل خاص — بنجيب رابط موقّع مؤقت لعرضها
export default function ChatImage({ uri }) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!uri) return undefined;
    if (/^https?:\/\//i.test(uri)) {
      setUrl(uri);
      return undefined;
    }
    fileSignedUrl(uri)
      .then((signed) => { if (active) setUrl(signed); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [uri]);

  if (failed) return <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><FileImage className="h-3 w-3" /> مرفق</span>;
  if (!url) return <span className="grid h-28 w-40 place-items-center rounded-lg bg-muted"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></span>;
  return <img src={url} alt="مرفق" className="max-h-56 w-full rounded-lg object-cover" />;
}
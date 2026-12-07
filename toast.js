import { toast } from "sonner";
import { playErrorSound, playSuccessSound } from "@/lib/sound";

// كل رسائل المنصة على شكل notification بيقعد ٥ ثواني:
// نجاح أخضر، خطأ أحمر، تحذير أصفر، معلومة زرقاء — ومعاها صوت حقيقي
const DURATION = 5000;

export const notify = {
  success: (title, description) => {
    playSuccessSound();
    toast.success(title, { description, duration: DURATION });
  },
  error: (title, description) => {
    playErrorSound();
    toast.error(title, { description, duration: DURATION });
  },
  warning: (title, description) => toast.warning(title, { description, duration: DURATION }),
  info: (title, description) => toast(title, { description, duration: DURATION }),
};

export default notify;
import { Component } from "react";
import { isRateLimitError } from "@/lib/rateLimit";
import RateLimitNotice from "@/components/RateLimitNotice";

// حماية أي صفحة: لو حصل خطأ في الرسم نعرض رسالة بدل صفحة فاضية
// رسائل الخطأ الخام (زي حد القراءة) مبتظهرش للمستخدم أبدًا
export default class PageErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("page error", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    if (isRateLimitError(this.state.error)) return <RateLimitNotice />;

    return (
      <div className="mx-auto max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
        <p className="text-sm font-extrabold text-destructive">حصلت مشكلة في تحميل الصفحة</p>
        <p className="mt-1.5 text-xs leading-7 text-muted-foreground">
          جرّب تحديث الصفحة، ولو المشكلة كمّلت كلّم الدعم الفني وهنساعدك على طول.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            تحديث الصفحة
          </button>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="rounded-xl border border-border px-4 py-2 text-xs font-bold"
          >
            جرّب تاني
          </button>
        </div>
      </div>
    );
  }
}
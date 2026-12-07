export default function QrCode({ value, size = 220, className = "" }) {
  if (!value) return null;
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(value)}`;
  return (
    <img
      src={src}
      alt={`QR ${value}`}
      width={size}
      height={size}
      className={`rounded-xl bg-white p-2 ${className}`}
    />
  );
}
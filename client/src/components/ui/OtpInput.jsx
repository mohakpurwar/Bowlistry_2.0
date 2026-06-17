import { useRef } from "react";

export default function OtpInput({ value = "", onChange, length = 6 }) {
  const refs = useRef([]);
  const arr = value.split("").concat(Array(length).fill("")).slice(0, length);

  const handle = (i, e) => {
    const ch = e.target.value.replace(/\D/g, "").slice(-1);
    const next = [...arr]; next[i] = ch;
    onChange(next.join(""));
    if (ch && i < length - 1) refs.current[i + 1]?.focus();
  };

  const onKey = (i, e) => {
    if (e.key === "Backspace" && !arr[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft"  && i > 0)           refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < length - 1)  refs.current[i + 1]?.focus();
  };

  const onPaste = (e) => {
    e.preventDefault();
    const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    onChange(p.padEnd(length, "").slice(0, length));
    refs.current[Math.min(p.length, length - 1)]?.focus();
  };

  return (
    <div className="otp-grid">
      {arr.map((v, i) => (
        <input
          key={i}
          ref={el => (refs.current[i] = el)}
          className="otp-i"
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={v}
          onChange={e => handle(i, e)}
          onKeyDown={e => onKey(i, e)}
          onPaste={onPaste}
        />
      ))}
    </div>
  );
}

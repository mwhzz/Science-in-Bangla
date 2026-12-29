import Link from "next/link";
export default function NotFound() {
  return <div className="card empty" style={{ marginTop: 28 }}><h1>পাতাটা খুঁজে পাওয়া গেল না</h1><p className="mute">ঠিকানা বদলে গেছে, অথবা লিংকে ভুল আছে।</p><Link className="btn" href="/">হোমে ফেরো</Link></div>;
}

import { Icon } from "../Icon";

const HOW = [
  { icon: "book", t: "পড়ো বা দেখো", d: "ছোট ছোট পাঠ, একেকটা ৪ থেকে ১৮ মিনিটের। প্রতিটি কোর্সের প্রথম পাঠ সবার জন্য খোলা।" },
  { icon: "lab", t: "নিজে করে দেখো", d: "ব্রাউজারের ভেতরেই ল্যাব, আর ছোটদের জন্য ঘরের জিনিস দিয়ে পরীক্ষা।" },
  { icon: "quiz", t: "কুইজে যাচাই করো", d: "ভুল হলে শুধু ভুল বলা হয় না, কেন ভুল সেটাও লেখা থাকে।" },
  { icon: "award", t: "সনদ নাও", d: "সব পাঠ শেষ হলে নিজের নামে সনদ প্রিন্ট করা যায়।" },
];

export function How() {
  return (
    <section className="sec card"><h2 style={{ marginBottom: 14 }}>একটা কোর্স যেভাবে চলে</h2>
      <ul className="how">{HOW.map((h) => <li key={h.t}><span className="round"><Icon name={h.icon} /></span><div><b>{h.t}</b><p className="mute">{h.d}</p></div></li>)}</ul>
    </section>
  );
}

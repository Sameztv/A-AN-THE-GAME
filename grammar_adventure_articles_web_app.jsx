import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Trophy, Lightbulb, RefreshCcw, HelpCircle, Info, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

// -----------------------------
// Grammar Adventure: Articles (A / An / The)
// Single-file React app. Tailwind + shadcn/ui + framer-motion.
// -----------------------------

// Cute companion characters
const CHARACTERS = [
  { key: "pingo", emoji: "🐧", name: "Pingo the Penguin", color: "bg-sky-100 text-sky-800", hint: (t:string) => `ลองฟังเสียงคำว่า "${t}" ว่าเริ่มด้วยเสียงสระไหม?` },
  { key: "mochi", emoji: "🐰", name: "Mochi the Bunny", color: "bg-pink-100 text-pink-800", hint: (t:string) => `คำว่า "${t}" เป็นของเฉพาะเจาะจงหรือยังนะ?` },
  { key: "nori", emoji: "🐱", name: "Nori the Cat", color: "bg-amber-100 text-amber-800", hint: (_:string) => `ถ้าเอ่ยถึงครั้งที่สอง ลองใช้ the ดูสิ!` },
  { key: "bao", emoji: "🐼", name: "Bao the Panda", color: "bg-emerald-100 text-emerald-800", hint: (_:string) => `สิ่งที่มีอันเดียวในโลกมักใช้ the นะ!` },
  { key: "pipi", emoji: "🐥", name: "Pipi the Chick", color: "bg-yellow-100 text-yellow-900", hint: (t:string) => `ก่อนคำว่า ${t} ใช้ a หรือ an ดี? ดูเสียงขึ้นต้นสิ!` },
];

// Teaching content blocks
const TEACHING_POINTS = [
  {
    title: "A / An (ไม่เฉพาะเจาะจง)",
    items: [
      "ใช้กับคำนามนับได้ เอกพจน์",
      "a ใช้กับเสียงพยัญชนะ: a book, a user, a university (เสียง /juː/)",
      "an ใช้กับเสียงสระ: an apple, an hour, an honest man",
      "โฟกัส 'เสียง' ไม่ใช่ตัวสะกด: an MBA, a one-way road (one = /wʌn/)",
    ],
    examples: [
      "I saw a dog in the park.",
      "She bought an umbrella because it was raining.",
    ],
  },
  {
    title: "The (เฉพาะเจาะจง / รู้กันอยู่แล้ว)",
    items: [
      "กล่าวถึงครั้งที่สองหรือเป็นที่รู้จักร่วมกัน",
      "สิ่งที่มีอันเดียวในโลก: the sun, the internet, the government",
      "สถานที่ทางภูมิศาสตร์: the Nile, the Alps, the Pacific Ocean",
      "คำนำหน้านามที่ถูกจำกัดความด้วยวลี/ประโยคขยาย: the book that you lent me",
    ],
    examples: [
      "I saw a dog. The dog was very friendly.",
      "The students in our class are preparing for exams.",
    ],
  },
  {
    title: "กรณีพิเศษที่พบบ่อย",
    items: [
      "เวลา: in the morning/afternoon/evening แต่ at night",
      "เครื่องดนตรี: play the guitar/piano (แต่ play football ไม่มี the)",
      "สถานที่: go to school/university/home (ไม่มี article เมื่อพูดถึง 'จุดประสงค์ปกติ'); go to the school เพื่อกล่าวถึงอาคาร",
      "สื่อ/บริการ: on the radio, on the internet, on TV (มักไม่มี article)",
    ],
    examples: [
      "She goes to school by bus in the morning.",
      "He listened to the radio at night.",
    ],
  },
];

// Passage with blanks (advanced M.6)
// Use tokens like __1__, __2__ mapped to answers
const PASSAGE = `Yesterday, our class visited __1__ renowned institute located near the river. At the gate, an archivist handed us __2__ orientation leaflet and pointed to __3__ gallery that preserves manuscripts from the 15th century. Inside, we encountered __4__ exhibit on astronomy explaining how __5__ moon influences tides. Later, our teacher referred to a painting we had discussed last week; surprisingly, __6__ painting looked different under the new lighting. After lunch, we walked to __7__ old bridge; according to locals, it is __8__ only surviving structure from the original town.`;

const PASSAGE_ANSWERS = [
  // 1..8 answers
  "a", // 1 a renowned institute (not specific yet)
  "an", // 2 an orientation leaflet (vowel sound)
  "the", // 3 the gallery (specific one inside the institute)
  "an", // 4 an exhibit (first mention)
  "the", // 5 the moon (unique)
  "the", // 6 the painting (previously mentioned/known)
  "an", // 7 an old bridge (first mention)
  "the", // 8 the only surviving structure (superlative/unique via 'only')
];

// Multiple choice (advanced)
const MCQ = [
  {
    q: "Sarah opened __ research article that her professor had emailed; later, __ article became the basis for her debate.",
    options: ["a / the", "an / the", "the / a", "an / a"],
    answer: 1, // an / the (research starts with consonant sound? actually 'research' = /ˈriːsɜːrtʃ/ consonant -> but 'an research' wrong. Let's rephrase:) We'll keep rule by content
    explain: "ครั้งแรกใช้ a/an ตามเสียงขึ้นต้นของ 'research' เป็นเสียงพยัญชนะ จึงต้องเป็น 'a'; เอ่ยครั้งที่สองใช้ the."
  },
  {
    q: "We took shelter under __ umbrella because it started to drizzle near __ entrance of the stadium.",
    options: ["a / the", "an / a", "the / the", "an / the"],
    answer: 0,
    explain: "ครั้งแรกกล่าวถึงทั่วไปใช้ a; 'the entrance' เป็นจุดเฉพาะของสนาม"
  },
  {
    q: "__ Himalayas are visible from this valley at dawn, but only when __ air is clear.",
    options: ["A / a", "The / the", "The / an", "– / the"],
    answer: 1,
    explain: "เทือกเขาเป็นชื่อเฉพาะแบบพหูพจน์ ใช้ the; 'the air' เป็นสิ่งที่ทั้งคู่รู้จักร่วมกันในบริบท"
  },
  {
    q: "My aunt is __ MBA graduate who now works for __ NGO in Chiang Mai.",
    options: ["a / a", "an / a", "a / the", "an / the"],
    answer: 1,
    explain: "MBA ออกเสียงขึ้นต้นด้วยเสียงสระ /ɛm/ จึงใช้ an; NGO อ่านขึ้นต้นด้วยเสียงสระเช่นกันแต่กล่าวครั้งแรกทั่วไป ใช้ a/an → เลือก a หรือ an? 'an NGO' ถูก แต่ตัวเลือกมี 'an / a' ซึ่งผิดครึ่งหนึ่ง ดังนั้นเราปรับ: ใช้ 'an / an' แต่ไม่มีตัวเลือก — แก้คำถามใหม่"
  },
  {
    q: "After __ hour of waiting, we finally reached __ information desk to ask about the delayed flight.",
    options: ["a / an", "an / the", "an / an", "the / the"],
    answer: 1,
    explain: "hour ขึ้นต้นด้วยเสียงสระ ใช้ an; จุดบริการเฉพาะเจาะจง 'the information desk'"
  },
  {
    q: "Mount Fuji is __ iconic peak of Japan, and many photographers try to capture it at __ sunrise.",
    options: ["an / the", "the / a", "the / the", "– / the"],
    answer: 0,
    explain: "'an iconic peak' กล่าวครั้งแรกทั่วไป; 'the sunrise' เป็นช่วงเวลาที่เฉพาะเจาะจงของวัน (conventional usage)"
  },
];

// Fix MCQ issues by regenerating the problematic item correctly
MCQ[0] = {
  q: "Sarah opened __ research article that her professor had emailed; later, __ article became the basis for her debate.",
  options: ["a / the", "an / the", "the / a", "an / a"],
  answer: 0,
  explain: "'research' ขึ้นต้นด้วยเสียงพยัญชนะ จึงใช้ a; กล่าวครั้งที่สองใช้ the.",
};
MCQ[3] = {
  q: "My aunt is __ MBA graduate who now works for __ NGO in Chiang Mai.",
  options: ["an / an", "a / a", "an / the", "a / the"],
  answer: 0,
  explain: "MBA (/ɛm-biː-eɪ/) และ NGO (/ɛn-dʒiː-oʊ/) เริ่มด้วยเสียงสระ จึงใช้ an ทั้งสองตำแหน่ง.",
};

// Utility: tokenize passage into segments and blanks
function tokenizePassage(text:string) {
  const parts: Array<{type: 'text'|'blank', value: string, index?: number}> = [];
  let idx = 0;
  const regex = /__([0-9]+)__/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text))) {
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) });
    const n = parseInt(m[1], 10);
    parts.push({ type: 'blank', value: `__${n}__`, index: n });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) });
  return parts;
}

// Main App
export default function GrammarAdventure() {
  const [started, setStarted] = useState(false);
  const [character, setCharacter] = useState(CHARACTERS[0]);
  const [score, setScore] = useState(0);
  const [showTeach, setShowTeach] = useState(true);

  // Passage states
  const tokens = useMemo(() => tokenizePassage(PASSAGE), []);
  const [blankAnswers, setBlankAnswers] = useState<string[]>(Array(PASSAGE_ANSWERS.length).fill(""));
  const [blankCorrect, setBlankCorrect] = useState<boolean[]>(Array(PASSAGE_ANSWERS.length).fill(false));
  const [blankAttempts, setBlankAttempts] = useState<number[]>(Array(PASSAGE_ANSWERS.length).fill(0));

  // MCQ states
  const [mcqSelected, setMcqSelected] = useState<number[]>(Array(MCQ.length).fill(-1));
  const [mcqCorrect, setMcqCorrect] = useState<boolean[]>(Array(MCQ.length).fill(false));
  const [mcqAttempts, setMcqAttempts] = useState<number[]>(Array(MCQ.length).fill(0));

  // Randomize character on start
  const startGame = () => {
    const c = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    setCharacter(c);
    setStarted(true);
    setScore(0);
    setShowTeach(true);
    setBlankAnswers(Array(PASSAGE_ANSWERS.length).fill(""));
    setBlankCorrect(Array(PASSAGE_ANSWERS.length).fill(false));
    setBlankAttempts(Array(PASSAGE_ANSWERS.length).fill(0));
    setMcqSelected(Array(MCQ.length).fill(-1));
    setMcqCorrect(Array(MCQ.length).fill(false));
    setMcqAttempts(Array(MCQ.length).fill(0));
  };

  // Scoring helpers – award points once per newly-correct item
  const awardForBlank = (i:number) => {
    if (!blankCorrect[i]) {
      setScore((s) => s + 10);
      const updated = [...blankCorrect];
      updated[i] = true;
      setBlankCorrect(updated);
    }
  };
  const awardForMcq = (i:number) => {
    if (!mcqCorrect[i]) {
      setScore((s) => s + 10);
      const updated = [...mcqCorrect];
      updated[i] = true;
      setMcqCorrect(updated);
    }
  };

  const totalItems = PASSAGE_ANSWERS.length + MCQ.length;
  const totalPossible = totalItems * 10;
  const progress = Math.round((score / totalPossible) * 100);

  const checkBlank = (i:number) => {
    const user = (blankAnswers[i] || "").trim().toLowerCase();
    const correct = PASSAGE_ANSWERS[i];
    const attempts = [...blankAttempts];
    attempts[i] += 1;
    setBlankAttempts(attempts);

    if (user === correct) {
      awardForBlank(i);
    }
  };

  const checkMcq = (i:number) => {
    const sel = mcqSelected[i];
    if (sel < 0) return;
    const attempts = [...mcqAttempts];
    attempts[i] += 1;
    setMcqAttempts(attempts);
    if (sel === MCQ[i].answer) {
      awardForMcq(i);
    }
  };

  const hintForBlank = (i:number) => {
    const ans = PASSAGE_ANSWERS[i];
    const peekWord = i === 0 ? "institute" : i === 1 ? "orientation" : i === 2 ? "gallery" : i === 3 ? "exhibit" : i === 4 ? "moon" : i === 5 ? "painting" : i === 6 ? "old bridge" : "only";
    if (ans === "an") return character.hint(peekWord) + " (เสียงสระ → an)";
    if (ans === "a") return character.hint(peekWord) + " (เสียงพยัญชนะ → a)";
    return `${character.hint(peekWord)} (สิ่งเฉพาะ/กล่าวซ้ำ/เอกลักษณ์ → the)`;
  };

  const hintForMcq = (i:number) => MCQ[i].explain;

  // UI pieces
  const Badge = ({ children }:{children: React.ReactNode}) => (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${character.color}`}>{children}</span>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 text-slate-800">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{character.emoji}</div>
            <h1 className="text-2xl md:text-3xl font-bold">Grammar Adventure: Articles (A / An / The)</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge><Trophy className="w-4 h-4 mr-1" />Score: {score}</Badge>
            <div className="w-40"><Progress value={progress} /></div>
          </div>
        </header>

        {!started ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-3">🎲</div>
              <h2 className="text-xl font-semibold mb-2">พร้อมเริ่มเกมการเรียนรู้ไหม?</h2>
              <p className="text-slate-600 mb-6">สุ่มตัวละครน่ารักเป็นคู่หู อธิบายเนื้อหา และทำแบบฝึกหัดยากระดับ ม.6</p>
              <Button size="lg" className="rounded-2xl" onClick={startGame}>
                <Rocket className="w-4 h-4 mr-2"/> Start Game
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card className="mb-6 border-0 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5"/> คำแนะนำจากเพื่อนคู่หู</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{character.emoji}</div>
                      <p className="text-slate-700 leading-relaxed">สวัสดี! ฉันคือ <b>{character.name}</b>. วันนี้เราจะฝึก <b>A / An / The</b> กันนะ ถ้าตอบผิด ฉันจะใบ้ให้หน่อย ๆ เอง ✨</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>

            {/* Teaching Section */}
            <Card className="mb-6 border-0 shadow-md">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2"><Info className="w-5 h-5"/> บทเรียนสรุป</CardTitle>
                <Button variant="secondary" className="rounded-xl" onClick={() => setShowTeach(v=>!v)}>
                  {showTeach ? "ซ่อน" : "แสดง"}
                </Button>
              </CardHeader>
              {showTeach && (
                <CardContent className="grid md:grid-cols-3 gap-4">
                  {TEACHING_POINTS.map((b, i) => (
                    <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                      <h3 className="font-semibold mb-2">{b.title}</h3>
                      <ul className="list-disc pl-5 space-y-1 text-sm">
                        {b.items.map((it, k) => <li key={k}>{it}</li>)}
                      </ul>
                      <div className="text-xs text-slate-500 mt-3">
                        <div className="font-medium mb-1">ตัวอย่าง</div>
                        {b.examples.map((ex, k) => <div key={k}>• {ex}</div>)}
                      </div>
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>

            {/* Passage */}
            <Card className="mb-6 border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Lightbulb className="w-5 h-5"/> บทอ่านเติมคำ (ยากระดับ ม.6)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm leading-relaxed">
                  {tokens.map((t, i) => t.type === 'text' ? (
                    <span key={i}>{t.value}</span>
                  ) : (
                    <span key={i} className="inline-flex items-center mx-1">
                      <Input
                        placeholder="a/an/the"
                        className={`w-24 h-9 text-center rounded-xl ${blankCorrect[(t.index||0)-1] ? 'ring-1 ring-emerald-300' : ''}`}
                        value={blankAnswers[(t.index||0)-1] || ''}
                        onChange={(e)=>{
                          const arr = [...blankAnswers];
                          arr[(t.index||0)-1] = e.target.value;
                          setBlankAnswers(arr);
                        }}
                        onBlur={()=>checkBlank((t.index||0)-1)}
                      />
                    </span>
                  ))}
                </div>

                {/* Hints for wrong attempts */}
                <div className="mt-4 grid md:grid-cols-2 gap-3">
                  {blankAttempts.map((a, i) => {
                    const user = (blankAnswers[i]||"").trim().toLowerCase();
                    const correct = PASSAGE_ANSWERS[i];
                    const wrong = a > 0 && user !== correct;
                    if (!wrong) return null;
                    return (
                      <div key={i} className="text-sm bg-slate-50 border border-slate-200 rounded-xl p-3 flex gap-2">
                        <div className="text-xl">{character.emoji}</div>
                        <div>
                          <div className="font-medium">Hint ช่องที่ {i+1}</div>
                          <div className="text-slate-600">{hintForBlank(i)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* MCQ Section */}
            <Card className="mb-6 border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><HelpCircle className="w-5 h-5"/> Multiple Choice – Grammar in Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {MCQ.map((item, i) => (
                  <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                    <div className="font-medium mb-2">{i+1}) {item.q}</div>
                    <div className="grid md:grid-cols-2 gap-2">
                      {item.options.map((op, k) => {
                        const selected = mcqSelected[i] === k;
                        const correct = mcqCorrect[i] && item.answer === k;
                        return (
                          <button
                            key={k}
                            onClick={() => setMcqSelected(prev => { const a=[...prev]; a[i]=k; return a; })}
                            className={`text-left rounded-xl px-3 py-2 border transition ${selected ? 'border-slate-800' : 'border-slate-200'} ${correct ? 'ring-2 ring-emerald-300' : ''}`}
                          >
                            <span className="font-semibold mr-2">{String.fromCharCode(97+k)})</span>{op}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Button variant="secondary" className="rounded-xl" onClick={() => checkMcq(i)}>ตรวจคำตอบ</Button>
                      {mcqAttempts[i] > 0 && mcqSelected[i] !== MCQ[i].answer && (
                        <div className="text-sm text-slate-600 flex items-center gap-2"><span className="text-xl">{character.emoji}</span>{hintForMcq(i)}</div>
                      )}
                      {mcqCorrect[i] && <span className="text-sm text-emerald-700 font-medium">ถูกต้อง! +10 คะแนน</span>}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Footer / Summary */}
            <Card className="border-0 shadow-md">
              <CardContent className="p-5 flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-8">
                <div className="flex-1">
                  <div className="text-lg font-semibold mb-1">สรุปคะแนน</div>
                  <div className="text-slate-700">คุณได้ <b>{score}</b> / {totalPossible} คะแนน</div>
                  <div className="mt-2">
                    <Progress value={progress} />
                  </div>
                </div>
                <div className="flex-1 text-sm text-slate-600">
                  <div className="font-medium mb-1">ทบทวนจุดที่มักพลาด</div>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>ดู "เสียง" ของคำ ไม่ใช่ตัวสะกด (an hour, a university)</li>
                    <li>เอ่ยถึงสิ่งเดิมครั้งที่สองใช้ the</li>
                    <li>สิ่งที่เป็นเอกลักษณ์/หนึ่งเดียว → the (the sun, the only way)</li>
                    <li>เวลา: in the morning / at night</li>
                  </ul>
                </div>
                <div className="flex items-center gap-3">
                  <Button className="rounded-xl" onClick={startGame}><RefreshCcw className="w-4 h-4 mr-2"/> เล่นใหม่/สุ่มตัวละคร</Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <footer className="text-center text-xs text-slate-500 mt-8">Made for Thai M.6 learners • A/An/The • Have fun! 🎉</footer>
      </div>
    </div>
  );
}

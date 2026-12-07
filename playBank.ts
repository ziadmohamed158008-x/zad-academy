/* ZAD PLAY — بنك الأسئلة المولّد
   ٢٠,٠٠٠ مستوى لكل قسم × ٦ أقسام × ١٠ أسئلة = ١,٢٠٠,٠٠٠ سؤال
   معظم المستويات من مستوى ٥,٠٠١ وفوق = صعب/خبير
   كل سؤال معاه «الفكرة» + شرحها بالمصري
*/

export const QUESTIONS_PER_LEVEL = 10;
export const SUBJECT_LEVELS = 20000;
export const SUBJECT_KEYS = ["grammar", "vocabulary", "reading", "listening", "writing", "mixed"];
export const TOTAL_LEVELS = SUBJECT_KEYS.length * SUBJECT_LEVELS;
export const TOTAL_QUESTIONS = TOTAL_LEVELS * QUESTIONS_PER_LEVEL;
export const LEVEL_COUNT = SUBJECT_LEVELS;

export const SUBJECT_INFO: Record<string, { label: string; ar: string }> = {
  grammar: { label: "Grammar", ar: "جرامر" },
  vocabulary: { label: "Vocabulary", ar: "فوكاب" },
  reading: { label: "Reading", ar: "قراءة" },
  listening: { label: "Listening", ar: "استماع" },
  writing: { label: "Writing", ar: "كتابة" },
  mixed: { label: "Mixed", ar: "منوّع" },
};

export const BAND_RANGES: Record<string, { from: number; to: number }> = {
  beginner: { from: 1, to: 1000 },
  easy: { from: 1001, to: 2500 },
  medium: { from: 2501, to: 5000 },
  hard: { from: 5001, to: 12000 },
  expert: { from: 12001, to: 20000 },
};

const BAND_TIME: Record<string, number> = { beginner: 600, easy: 540, medium: 480, hard: 360, expert: 300 };

const BAND_DESC: Record<string, string> = {
  beginner: "١٠ أسئلة تسخين — الأساسيات من غير لخبطة",
  easy: "١٠ أسئلة سهلة — ثبّت اللي اتعلمته",
  medium: "١٠ أسئلة متوسطة — ابدأ تشغّل دماغك",
  hard: "١٠ أسئلة صعبة — كل واحدة فيها فكرة تستاهل",
  expert: "١٠ أسئلة خبير — مصايد وأفكار متقدمة، ركّز جامد",
};

export function bandFor(order: number) {
  if (order <= 1000) return "beginner";
  if (order <= 2500) return "easy";
  if (order <= 5000) return "medium";
  if (order <= 12000) return "hard";
  return "expert";
}

export const levelId = (subject: string, order: number) => `${subject}-${order}`;

export function parseLevelId(id: any) {
  const match = /^([a-z]+)-(\d{1,5})$/.exec(String(id || ""));
  if (!match) return null;
  const subject = match[1];
  const order = Number(match[2]);
  if (!SUBJECT_KEYS.includes(subject)) return null;
  if (!(order >= 1 && order <= SUBJECT_LEVELS)) return null;
  return { subject, order };
}

export function levelDesign(subject: string, order: number) {
  const band = bandFor(order);
  const info = SUBJECT_INFO[subject] || SUBJECT_INFO.grammar;
  return {
    id: levelId(subject, order),
    subject,
    order,
    level: band,
    title: `${info.label} — Level ${order}`,
    description: BAND_DESC[band],
    time_seconds: BAND_TIME[band],
    pass_percent: 60,
    points: 0,
    max_attempts: 99,
    question_count: QUESTIONS_PER_LEVEL,
    difficulty: band,
    unlock_stage_id: order > 1 ? levelId(subject, order - 1) : "",
  };
}

/* ------------------------------- helpers ------------------------------- */

const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const rng = (seed: number) => {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T,>(list: T[], r: () => number): T => list[Math.floor(r() * list.length) % list.length];

const shuffle = <T,>(list: T[], r: () => number): T[] => {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

type Raw = { prompt: string; correct: string; distractors: string[]; idea: string; explanation: string };
const q = (prompt: string, correct: string, distractors: string[], idea: string, explanation: string): Raw => ({ prompt, correct, distractors, idea, explanation });

const finalize = (item: Raw, r: () => number) => {
  const set: string[] = [item.correct];
  for (const d of item.distractors) {
    if (set.length >= 4) break;
    if (d && !set.includes(d)) set.push(d);
  }
  let n = 1;
  while (set.length < 4) set.push(`${item.correct} (${n++})`);
  return {
    prompt: item.prompt,
    options: shuffle(set, r).map((text, i) => ({ key: String.fromCharCode(65 + i), text })),
    correct: item.correct,
    idea: item.idea,
    explanation: item.explanation,
    type: "mcq",
  };
};

/* ------------------------------- data pools ------------------------------- */

const IRREGULAR = [
  ["go", "went", "gone"], ["eat", "ate", "eaten"], ["write", "wrote", "written"], ["see", "saw", "seen"],
  ["take", "took", "taken"], ["make", "made", "made"], ["buy", "bought", "bought"], ["bring", "brought", "brought"],
  ["teach", "taught", "taught"], ["break", "broke", "broken"], ["choose", "chose", "chosen"], ["forget", "forgot", "forgotten"],
  ["speak", "spoke", "spoken"], ["give", "gave", "given"], ["find", "found", "found"], ["send", "sent", "sent"],
  ["spend", "spent", "spent"], ["win", "won", "won"], ["build", "built", "built"], ["sell", "sold", "sold"],
  ["drink", "drank", "drunk"], ["drive", "drove", "driven"], ["fly", "flew", "flown"], ["swim", "swam", "swum"],
  ["sing", "sang", "sung"], ["begin", "began", "begun"], ["lose", "lost", "lost"], ["grow", "grew", "grown"],
  ["catch", "caught", "caught"], ["pay", "paid", "paid"], ["wear", "wore", "worn"], ["rise", "rose", "risen"],
];

const PLURALS = [
  ["child", "children"], ["box", "boxes"], ["city", "cities"], ["knife", "knives"], ["foot", "feet"],
  ["tooth", "teeth"], ["man", "men"], ["woman", "women"], ["mouse", "mice"], ["leaf", "leaves"],
  ["baby", "babies"], ["sheep", "sheep"], ["glass", "glasses"], ["story", "stories"], ["potato", "potatoes"],
  ["photo", "photos"], ["family", "families"], ["half", "halves"], ["crisis", "crises"], ["analysis", "analyses"],
];

const QUESTION_WORDS = [
  ["___ is your name?", "What", ["Who", "Where", "When"]],
  ["___ do you live?", "Where", ["What", "Why", "Which"]],
  ["___ are you late?", "Why", ["Who", "What", "Whose"]],
  ["___ book is this?", "Whose", ["Who", "Which", "Why"]],
  ["___ did you arrive?", "When", ["What", "Who", "Whose"]],
  ["___ is calling you?", "Who", ["Whose", "Which", "Why"]],
  ["___ do you go to school?", "How", ["What", "Who", "Whose"]],
  ["___ of the two do you prefer?", "Which", ["What", "Who", "Whose"]],
];

const PREP_TIME = [
  ["___ 7 o'clock", "at", ["in", "on", "by"]], ["___ Monday", "on", ["in", "at", "for"]],
  ["___ summer", "in", ["on", "at", "by"]], ["___ the evening", "in", ["on", "at", "by"]],
  ["___ Friday morning", "on", ["in", "at", "by"]], ["___ midnight", "at", ["in", "on", "by"]],
  ["___ 2024", "in", ["on", "at", "by"]], ["___ my birthday", "on", ["in", "at", "by"]],
  ["___ two hours", "for", ["since", "in", "at"]], ["___ last year", "since", ["for", "in", "on"]],
];

const PREP_PLACE = [
  ["The book is ___ the table.", "on", ["in", "at", "over"]],
  ["She lives ___ Cairo.", "in", ["on", "at", "to"]],
  ["He is waiting ___ the bus stop.", "at", ["on", "in", "to"]],
  ["The cat is hiding ___ the bed.", "under", ["on", "over", "in"]],
  ["The school is ___ the bank and the shop.", "between", ["among", "in", "through"]],
  ["We walked ___ the bridge.", "across", ["through", "between", "above"]],
  ["There is a lamp ___ the desk.", "above", ["below", "between", "through"]],
  ["The pen is ___ my bag.", "in", ["at", "on", "to"]],
];

const SPELLINGS = [
  ["beautiful", ["beautifull", "beatiful", "beutiful"]], ["necessary", ["neccessary", "necesary", "necessery"]],
  ["accommodation", ["accomodation", "acommodation", "acommadation"]], ["environment", ["enviroment", "environmant", "envirnoment"]],
  ["definitely", ["definetly", "definately", "definitly"]], ["separate", ["seperate", "seperete", "sepatate"]],
  ["successful", ["sucessful", "successfull", "succesful"]], ["recommend", ["recomend", "reccomend", "reccommend"]],
  ["knowledge", ["knowlege", "knoledge", "knowledje"]], ["experience", ["experiance", "expirience", "experence"]],
  ["government", ["goverment", "governmant", "govenment"]], ["immediately", ["imediately", "immediatly", "imediatly"]],
  ["opportunity", ["oportunity", "opportunety", "oppertunity"]], ["rhythm", ["rythm", "rhythim", "rythym"]],
  ["conscience", ["concience", "consience", "consciense"]], ["occurred", ["occured", "ocurred", "occurrd"]],
  [" embarrassed", ["embarassed", "embarrased", "embarrazed"]], ["maintenance", ["maintainance", "maintenence", "maintanance"]],
  ["pronunciation", ["pronounciation", "pronuntiation", "prononciation"]], ["temperature", ["temprature", "tempreture", "temparature"]],
  ["business", ["buisness", "bussiness", "busines"]], ["foreign", ["foriegn", "forein", "forign"]],
  ["convenient", ["convinient", "conveniant", "convienient"]], ["enthusiasm", ["enthusiams", "enthousiasm", "enthusiasim"]],
];

const COLLOCATIONS = [
  ["make", "a decision", ["do", "take", "have"]], ["do", "homework", ["make", "take", "give"]],
  ["take", "a photo", ["make", "do", "have"]], ["have", "breakfast", ["make", "do", "take"]],
  ["make", "a mistake", ["do", "take", "have"]], ["do", "the dishes", ["make", "take", "give"]],
  ["take", "a break", ["make", "do", "have"]], ["have", "a shower", ["make", "do", "take"]],
  ["make", "progress", ["do", "take", "have"]], ["do", "business", ["make", "take", "have"]],
  ["take", "responsibility", ["make", "do", "have"]], ["have", "an idea", ["make", "do", "take"]],
  ["make", "an effort", ["do", "take", "have"]], ["do", "research", ["make", "take", "have"]],
  ["take", "part", ["make", "do", "have"]], ["have", "fun", ["make", "do", "take"]],
  ["pay", "attention", ["make", "give", "do"]], ["keep", "a promise", ["make", "hold", "take"]],
  ["break", "the rules", ["make", "do", "take"]], ["catch", "a cold", ["take", "make", "have"]],
];

const IDIOMS = [
  ["a piece of cake", "very easy", ["very expensive", "very late", "very rare"]],
  ["under the weather", "slightly ill", ["very happy", "very rich", "very busy"]],
  ["once in a blue moon", "very rarely", ["every day", "at night", "very quickly"]],
  ["break the ice", "start a conversation", ["end a friendship", "make a mistake", "lose money"]],
  ["hit the books", "study hard", ["clean the shelves", "buy novels", "give up studying"]],
  ["let the cat out of the bag", "reveal a secret", ["buy a pet", "tell a joke", "lose a bag"]],
  ["cost an arm and a leg", "be very expensive", ["be very cheap", "be dangerous", "be painful"]],
  ["see eye to eye", "agree completely", ["look at someone", "refuse to talk", "fall in love"]],
  ["on the fence", "undecided", ["very sure", "very angry", "very tired"]],
  ["a blessing in disguise", "something good that seemed bad", ["a hidden gift", "a big problem", "a strange person"]],
  ["bite the bullet", "accept something difficult", ["eat quickly", "refuse to act", "tell a lie"]],
  ["burn the midnight oil", "work late at night", ["waste money", "sleep early", "cook dinner"]],
  ["spill the beans", "reveal information", ["drop food", "make a mess", "cook badly"]],
  ["in hot water", "in trouble", ["relaxed", "confused", "very clean"]],
  ["kill two birds with one stone", "achieve two goals at once", ["hurt two people", "waste two chances", "miss both chances"]],
  ["the last straw", "the final problem you can accept", ["the last chance", "a small gift", "the first step"]],
  ["throw in the towel", "give up", ["start fighting", "clean the room", "win a prize"]],
  ["beat around the bush", "avoid the main point", ["speak loudly", "tell the truth", "work in a garden"]],
  ["pull someone's leg", "joke with someone", ["hurt someone", "help someone", "arrest someone"]],
  ["a long shot", "something unlikely to succeed", ["a fast runner", "a sure win", "a short film"]],
  ["call it a day", "stop working for today", ["name the day", "start early", "waste the day"]],
  ["get cold feet", "become nervous and hesitant", ["feel very cold", "walk slowly", "get angry"]],
  ["in the same boat", "in the same difficult situation", ["travelling together", "very rich", "completely lost"]],
  ["cut corners", "do something badly to save time", ["turn quickly", "paint a wall", "take a shortcut"]],
  ["on cloud nine", "extremely happy", ["very high", "very confused", "very sleepy"]],
  ["the tip of the iceberg", "a small visible part of a big problem", ["a cold surprise", "a small success", "a dangerous trip"]],
  ["make ends meet", "have just enough money", ["become friends", "finish a project", "travel far"]],
  ["turn a blind eye", "deliberately ignore something", ["become blind", "sleep deeply", "look carefully"]],
  ["up in the air", "still undecided", ["very high", "completely finished", "extremely angry"]],
  ["off the top of my head", "without checking details", ["in a rude way", "very carefully", "after long study"]],
];

const PHRASAL = [
  ["give up", "stop trying", ["look for something", "make something tidy", "wake up early"]],
  ["look after", "take care of", ["search behind", "admire someone", "wait for"]],
  ["put off", "postpone", ["wear something", "switch off", "write down"]],
  ["turn down", "reject", ["lower the volume", "arrive late", "feel happy"]],
  ["find out", "discover", ["go outside", "leave quickly", "make a plan"]],
  ["break down", "stop working", ["start again", "shout loudly", "fall asleep"]],
  ["carry on", "continue", ["take a bag", "stop suddenly", "get dressed"]],
  ["get over", "recover from", ["climb above", "forget a name", "jump over"]],
  ["run out of", "have none left", ["escape from", "exercise outside", "run fast"]],
  ["come up with", "invent or think of", ["climb up", "arrive early", "refuse politely"]],
  ["set up", "establish", ["place on a table", "go to bed", "finish quickly"]],
  ["take off", "leave the ground", ["remove a hat", "go to sleep", "close a shop"]],
  ["bring up", "raise a child", ["carry upstairs", "return something", "become angry"]],
  ["look forward to", "wait for happily", ["look straight", "hurry forward", "search for"]],
  ["cut down on", "reduce", ["cut a tree", "fall down", "paint over"]],
  ["deal with", "handle", ["share with", "trade with", "agree with"]],
  ["put up with", "tolerate", ["build a wall", "live upstairs", "raise a price"]],
  ["hold on", "wait", ["pick up", "switch off", "turn around"]],
  ["take over", "gain control", ["carry outside", "repeat again", "become tired"]],
  ["work out", "exercise or solve", ["go outside", "leave work", "get ill"]],
  ["put out", "extinguish", ["place outside", "publish a book", "become angry"]],
  ["call off", "cancel", ["telephone someone", "shout loudly", "dress formally"]],
  ["go over", "review", ["travel abroad", "become popular", "fall down"]],
  ["hand in", "submit", ["give a present", "raise your hand", "pull inside"]],
];

const ADV_SYNONYMS = [
  ["meticulous", "very careful", ["very careless", "very slow", "very noisy"]],
  ["reluctant", "unwilling", ["very eager", "very rude", "very quick"]],
  ["inevitable", "unavoidable", ["unlikely", "unfair", "unclear"]],
  ["concise", "brief but clear", ["long and boring", "rude and loud", "wrong and confusing"]],
  ["ambiguous", "unclear", ["obvious", "angry", "careless"]],
  ["profound", "deep and meaningful", ["shallow", "funny", "temporary"]],
  ["lucrative", "profitable", ["expensive", "difficult", "relaxing"]],
  ["resilient", "able to recover quickly", ["easily broken", "very lazy", "extremely rich"]],
  ["tedious", "boring and long", ["short and fun", "easy and clear", "loud and bright"]],
  ["astute", "shrewd and clever", ["confused", "generous", "careless"]],
  ["candid", "honest and direct", ["shy", "rude", "secretive"]],
  ["vigilant", "watchful", ["sleepy", "careless", "noisy"]],
  ["futile", "useless", ["useful", "difficult", "expensive"]],
  ["coherent", "logically connected", ["broken", "emotional", "hidden"]],
  ["redundant", "unnecessarily repeated", ["essential", "creative", "short"]],
  ["plausible", "believable", ["impossible", "rude", "boring"]],
  ["arduous", "very difficult", ["very easy", "very short", "very cheap"]],
  ["impartial", "fair and neutral", ["biased", "angry", "wealthy"]],
  ["tenacious", "determined", ["weak", "lazy", "polite"]],
  ["prudent", "wise and careful", ["reckless", "funny", "silent"]],
  ["scarce", "rare and limited", ["plenty", "cheap", "fresh"]],
  ["succinct", "expressed briefly", ["very long", "very rude", "very unclear"]],
  ["obsolete", "no longer used", ["brand new", "very useful", "very common"]],
  ["robust", "strong and reliable", ["fragile", "slow", "untidy"]],
];

const ACADEMIC = [
  ["significant", "important enough to notice", ["very small", "very funny", "very old"]],
  ["constraint", "a limit or restriction", ["a strong opinion", "a quick result", "a hidden benefit"]],
  ["implement", "put a plan into action", ["cancel a plan", "study a plan", "copy a plan"]],
  ["subsequent", "coming after something", ["coming before", "happening never", "happening twice a day"]],
  ["diverse", "varied", ["identical", "limited", "old-fashioned"]],
  ["derive", "obtain from a source", ["throw away", "guess randomly", "break apart"]],
  ["allocate", "distribute for a purpose", ["collect together", "hide away", "buy cheaply"]],
  ["framework", "a basic structure", ["a final answer", "a small mistake", "a loud noise"]],
  ["indicate", "show or suggest", ["hide", "refuse", "repeat"]],
  ["sustain", "keep going over time", ["stop suddenly", "begin late", "change often"]],
  ["assess", "judge the value or quality", ["ignore completely", "copy exactly", "repeat loudly"]],
  ["crucial", "extremely important", ["slightly useful", "completely optional", "easily replaced"]],
  ["correlate", "have a connection", ["argue", "explain", "decline"]],
  ["hypothesis", "a proposed explanation", ["a proven fact", "a final decision", "a common error"]],
  ["diminish", "become smaller", ["grow quickly", "stay same", "turn bright"]],
  ["neutral", "not supporting either side", ["strongly supportive", "extremely angry", "very curious"]],
  ["widespread", "found in many places", ["extremely rare", "carefully hidden", "quickly built"]],
  ["preliminary", "happening before the main part", ["final", "accidental", "unnecessary"]],
  ["explicit", "stated clearly and directly", ["hinted at", "completely hidden", "badly written"]],
  ["notion", "an idea or belief", ["a physical object", "a loud sound", "a written rule"]],
];

const CONFUSABLE = [
  ["The new rule will ___ the way students study.", "affect", ["effect", "effort", "afford"], "affect = فعل (يأثر)، effect = اسم (التأثير)", "الفرق بيتحدد من موقع الكلمة: بعد will محتاجين فعل → affect."],
  ["The medicine had a strong ___ on him.", "effect", ["affect", "effort", "affection"], "effect = اسم، affect = فعل", "المكان ده اسم بعد strong → effect."],
  ["She is a very ___ person; she notices small details.", "sensible", ["sensitive", "sensational", "senseless"], "sensible = عاقل، sensitive = حساس", "الكلام عن العقل والحكمة → sensible."],
  ["My skin is very ___ to strong soap.", "sensitive", ["sensible", "sensational", "senseless"], "sensitive = حساس، sensible = عاقل", "الحساسية للصابون → sensitive."],
  ["The country is facing a serious economic ___.", "crisis", ["crises", "criteria", "critic"], "crisis مفرد، crises جمع", "a serious + مفرد → crisis."],
  ["The teacher gave us clear ___ about the project.", "advice", ["advices", "advise", "advising"], "advice غير معدود، advise فعل", "advice مالوش جمع بـ s؛ والجملة محتاجة اسم."],
  ["I ___ you to start early.", "advise", ["advice", "advices", "advisedly"], "advise فعل، advice اسم", "بعد I محتاجين فعل → advise."],
  ["He was ___ of the danger but continued anyway.", "aware", ["awake", "alive", "alone"], "aware of = مدرك لـ", "التعبير الصح aware of، والمعنى مدرك للخطر."],
  ["The two brothers have very ___ interests.", "similar", ["same", "similarly", "simile"], "similar + اسم، same بتيجي بـ the", "similar interests، لكن the same interests — هنا مفيش the."],
  ["Her answer was ___ correct, with only one small mistake.", "principally", ["principally so", "principled", "principal"], "principal = رئيسي، principle = مبدأ", "المعنى: في الأساس صح — principally correct."],
  ["This is a ___ question about the main idea.", "principal", ["principle", "principally", "principled"], "principal صفة = رئيسي، principle اسم = مبدأ", "قبل question محتاجين صفة → principal."],
  ["It was an ___ mistake that we can forgive.", "honest", ["honesty", "honestly", "honestness"], "honest صفة، honesty اسم", "قبل mistake → صفة honest."],
  ["The film was ___ and a little scary.", "imaginative", ["imaginary", "imaginable", "imagination"], "imaginative = خياله واسع (إيجابي)، imaginary = خيالي غير حقيقي", "وصف الفيلم بالإبداع → imaginative."],
  ["The dragon in the story is an ___ creature.", "imaginary", ["imaginative", "imaginable", "imagination"], "imaginary = غير موجود حقيقة", "التنين مش موجود → imaginary."],
  ["The ___ of the building took two years.", "construction", ["construct", "constructive", "constructing"], "construction اسم، construct فعل", "بعد the وقبل of محتاجين اسم → construction."],
  ["Tourism is a major source of ___ for the city.", "revenue", ["income tax", "salary", "wage"], "revenue = إيرادات (للشركات/المدن)، salary/wage = راتب فرد", "دخل المدينة من السياحة → revenue."],
  ["She gave a ___ explanation that everyone understood.", "clear", ["clearly", "clarity", "clearness"], "clear صفة، clearly حال", "قبل explanation → صفة clear."],
  ["He spoke ___ so everyone could follow.", "clearly", ["clear", "clarity", "clearness"], "clearly حال يوصف الفعل spoke", "بيوصف طريقة الكلام → clearly."],
  ["We had to ___ the meeting because of the storm.", "cancel", ["cancellation", "cancelled", "cancelling"], "cancel فعل، cancellation اسم", "بعد to محتاجين مصدر → cancel."],
  ["The company announced the ___ of the event.", "cancellation", ["cancel", "cancelled", "cancelling"], "cancellation اسم، cancel فعل", "بعد the محتاجين اسم → cancellation."],
];

const PREFIX = [
  ["possible", "impossible", ["inpossible", "unpossible", "dispossible"]],
  ["legal", "illegal", ["inlegal", "unlegal", "dislegal"]],
  ["regular", "irregular", ["inregular", "unregular", "disregular"]],
  ["responsible", "irresponsible", ["inresponsible", "unresponsible", "disresponsible"]],
  ["correct", "incorrect", ["uncorrect", "ilcorrect", "discorrect"]],
  ["polite", "impolite", ["unpolite", "inpolite", "dispolite"]],
  ["agree", "disagree", ["unagree", "inagree", "misagree"]],
  ["understand", "misunderstand", ["ununderstand", "disunderstand", "inunderstand"]],
  ["appear", "disappear", ["unappear", "inappear", "misappear"]],
  ["honest", "dishonest", ["unhonest", "inhonest", "imhonest"]],
  ["fair", "unfair", ["infair", "disfair", "imfair"]],
  ["logical", "illogical", ["unlogical", "inlogical", "dislogical"]],
  ["patient", "impatient", ["unpatient", "inpatient", "dispatient"]],
  ["obey", "disobey", ["unobey", "inobey", "misobey"]],
  ["adequate", "inadequate", ["unadequate", "inadequate enough", "disadequate"]],
  ["mature", "immature", ["unmature", "inmature", "dismature"]],
];

const WORD_FAMILY = [
  ["decide", "decision", "decisive"], ["create", "creation", "creative"], ["imagine", "imagination", "imaginative"],
  ["succeed", "success", "successful"], ["develop", "development", "developmental"], ["explain", "explanation", "explanatory"],
  ["improve", "improvement", "improved"], ["describe", "description", "descriptive"], ["agree", "agreement", "agreeable"],
  ["appear", "appearance", "apparent"], ["perform", "performance", "performing"], ["argue", "argument", "argumentative"],
  ["strong", "strength", "strong"], ["long", "length", "long"], ["wide", "width", "wide"],
  ["high", "height", "high"], ["deep", "depth", "deep"], ["grow", "growth", "growing"],
  ["believe", "belief", "believable"], ["know", "knowledge", "knowledgeable"], ["choose", "choice", "choosy"],
  ["rely", "reliance", "reliable"], ["depend", "dependence", "dependent"], ["differ", "difference", "different"],
  ["analyse", "analysis", "analytical"], ["economy", "economy", "economic"], ["politics", "politics", "political"],
  ["advise", "advice", "advisable"], ["satisfy", "satisfaction", "satisfactory"], ["produce", "production", "productive"],
  ["invent", "invention", "inventive"], ["compete", "competition", "competitive"], ["employ", "employment", "employable"],
  ["apply", "application", "applicable"], ["organise", "organisation", "organised"], ["prepare", "preparation", "preparatory"],
  ["require", "requirement", "required"], ["manage", "management", "managerial"], ["explore", "exploration", "exploratory"],
  ["convince", "conviction", "convincing"], ["protect", "protection", "protective"], ["attract", "attraction", "attractive"],
  ["assist", "assistance", "helpful"], ["depend on", "dependency", "dependent"], ["announce", "announcement", "announced"],
  ["fail", "failure", "failing"], ["mix", "mixture", "mixed"], ["depart", "departure", "departed"],
  ["arrive", "arrival", "arriving"], ["recover", "recovery", "recovered"], ["lose", "loss", "lost"],
];

const VERB_PATTERN = [
  ["deny", "___ taking the money.", "denied", ["denied to take", "denied take", "denied taken"]],
  ["accuse", "He was accused ___ stealing the file.", "of", ["for", "with", "about"]],
  ["prevent", "The rain prevented us ___ leaving.", "from", ["to", "of", "for"]],
  ["succeed", "She succeeded ___ passing the test.", "in", ["to", "at", "for"]],
  ["insist", "He insisted ___ paying the bill.", "on", ["to", "for", "at"]],
  ["apologise", "She apologised ___ arriving late.", "for", ["of", "to", "about"]],
  ["blame", "They blamed him ___ the accident.", "for", ["of", "on", "to"]],
  ["congratulate", "We congratulated her ___ winning.", "on", ["for", "at", "with"]],
  ["remind", "Please remind me ___ call her.", "to", ["for", "of", "about"]],
  ["look forward", "I look forward to ___ from you.", "hearing", ["hear", "heard", "be hearing"]],
  ["object", "He objected to ___ treated like a child.", "being", ["be", "been", "is"]],
  ["capable", "She is capable ___ finishing it alone.", "of", ["to", "for", "in"]],
];

const PREP_DEP = [
  ["depend ___", "on", ["of", "in", "at"]],
  ["interested ___", "in", ["on", "at", "for"]],
  ["good ___", "at", ["in", "on", "for"]],
  ["afraid ___", "of", ["from", "with", "at"]],
  ["similar ___", "to", ["with", "of", "from"]],
  ["responsible ___", "for", ["of", "to", "at"]],
  ["famous ___", "for", ["of", "with", "in"]],
  ["capable ___", "of", ["to", "for", "in"]],
  ["aware ___", "of", ["to", "for", "in"]],
  ["different ___", "from", ["than", "of", "to"]],
  ["married ___", "to", ["with", "for", "of"]],
  ["worried ___", "about", ["of", "for", "on"]],
  ["keen ___", "on", ["to", "for", "in"]],
  ["satisfied ___", "with", ["of", "for", "to"]],
  ["addicted ___", "to", ["with", "of", "on"]],
];

/* --------------------------- hard item banks --------------------------- */

type Item = [string, string, string[], string, string];

const HARD_GRAMMAR: Record<string, Item[]> = {
  mixedConditional: [
    ["If I had studied medicine, I ___ a doctor now.", "would be", ["will be", "would have been", "am"], "شرط مختلط: ماضي في الشرط ← حاضر في النتيجة", "الشرط في الماضي (had studied) والنتيجة في الوقت الحالي (now) → would + مصدر. لو كتبنا would have been يبقى النتيجة في الماضي، وده مش متسق مع now."],
    ["If she ___ so shy, she would have spoken at the meeting yesterday.", "weren't", ["hadn't been", "isn't", "wouldn't be"], "شرط مختلط: حاضر في الشرط ← ماضي في النتيجة", "الشخصية (خجل) حاضرة ودائمة، والنتيجة حصلت أمس → If + past simple, would have + p.p. الاختيار hadn't been يحوّلها لماضي والنتيجة ماضي، وده مش المطلوب."],
    ["If he ___ the map, we wouldn't be lost right now.", "had brought", ["brought", "brings", "would bring"], "شرط مختلط: ماضي في الشرط ← حاضر في النتيجة", "نسيان الخريطة حصل في الماضي، والضياع نتيجته دلوقتي (right now) → if + had + p.p., would + مصدر."],
    ["If they were more organised, they ___ the deadline last week.", "would have met", ["will meet", "would meet", "met"], "شرط مختلط: حاضر في الشرط ← ماضي في النتيجة", "عدم التنظيم صفة حاضرة، والموعد النهائي كان الأسبوع اللي فات → would have + p.p."],
    ["If I didn't have an exam tomorrow, I ___ with you tonight.", "would go out", ["will go out", "would have gone out", "went out"], "شرط مختلط: حاضر في الشرط ← حاضر/مستقبل في النتيجة", "الامتحان بكرة (حاضر مؤثر) والنتيجة الليلة → would + مصدر. would have gone out معناه خرجت في الماضي وده غلط."],
    ["If you had taken the earlier train, you ___ here by now.", "would be", ["would have been", "will be", "are"], "شرط مختلط: ماضي في الشرط ← حاضر في النتيجة", "by now = بحلول دلوقتي → النتيجة حاضر، فبنستخدم would + مصدر مش would have + p.p."],
    ["If he weren't so careless, he ___ his keys yesterday.", "wouldn't have lost", ["didn't lose", "wouldn't lose", "won't lose"], "شرط مختلط: حاضر في الشرط ← ماضي في النتيجة", "الإهمال صفة حاضرة، وفقدان المفاتيح حصل أمس → wouldn't have + p.p."],
    ["If we had left home earlier, we ___ stuck in traffic now.", "wouldn't be", ["wouldn't have been", "won't be", "aren't"], "شرط مختلط: ماضي في الشرط ← حاضر في النتيجة", "now هي الكلمة المفتاحية → النتيجة في الحاضر: wouldn't + مصدر."],
    ["If she spoke English fluently, she ___ that job last month.", "would have got", ["would get", "will get", "got"], "شرط مختلط: حاضر في الشرط ← ماضي في النتيجة", "المهارة حاضرة، والوظيفة كانت الشهر اللي فات → would have + p.p."],
    ["If it weren't raining, we ___ the match from the start.", "would have watched", ["would watch", "will watch", "watched"], "شرط مختلط: حاضر في الشرط ← ماضي في النتيجة", "المطر دلوقتي، والمشاهدة كانت من البداية (ماضي) → would have + p.p."],
  ],
  conditionalInversion: [
    ["___ I known about the traffic, I would have left earlier.", "Had", ["If", "Have", "Did"], "الشرط الثالث المقلوب: Had + فاعل + p.p.", "لما نشيل if في الشرط الثالث بنقلب الترتيب: Had I known = If I had known. مبنقولش If I known."],
    ["___ you need help, please call me.", "Should", ["Would", "Will", "Had"], "شرط رسمي مقلوب بـ Should", "Should you need = If you should need — أسلوب رسمي شائع في الإيميلات والخطابات."],
    ["___ he arrived earlier, he would have caught the train.", "Had", ["If", "Did", "Has"], "الشرط الثالث المقلوب", "بعد Had بنحط الفاعل ثم p.p. (Had he arrived) — من غير if."],
    ["Not only ___ she sing beautifully, but she also writes songs.", "does", ["do", "is", "has"], "Not only في أول الجملة ← قلب الفعل المساعد", "بعد Not only بنقلب: does + فاعل + مصدر. She sings → does she sing."],
    ["Never ___ I seen such a confusing exam.", "have", ["did", "had", "was"], "Never في الأول ← present perfect مقلوب", "never + have + I + p.p. (seen) — التركيب الصح في المضارع التام."],
    ["Hardly ___ he started speaking when the bell rang.", "had", ["has", "did", "was"], "Hardly + had + فاعل + p.p. + when", "Hardly...when بتطلب ماضي تام مقلوب: Hardly had he started."],
    ["Under no circumstances ___ you open that door.", "should", ["you should", "should you to", "do you should"], "النفي القوي في الأول ← should + فاعل + مصدر", "شيلنا you should وحطينا should you. ومبنحطش to بعد الأزمنة الناقصة."],
    ["Little ___ he realise that the answer was on the board.", "did", ["does", "was", "had"], "Little في الأول ← قلب بالماضي", "Little did he realise — تعبير تأكيدي معناه: ما كانش مدرك خالص."],
    ["No sooner ___ we sat down than the film started.", "had", ["did", "have", "were"], "No sooner...than بتطلب ماضي تام مقلوب", "No sooner had we sat down than... — التركيب ثابت."],
    ["Rarely ___ such a well-written essay.", "have I read", ["I have read", "did I read", "I read"], "Rarely في الأول ← قلب الفعل المساعد", "Rarely + have + I + p.p. — لو سبنا الترتيب العادي تبقى الجملة غلط."],
  ],
  subjunctive: [
    ["The manager insisted that the report ___ by Monday.", "be submitted", ["is submitted", "will be submitted", "submitted"], "Subjunctive بعد insist/demand: that + فاعل + مصدر", "بعد insist that بنستخدم المصدر المجرد في المبني للمجهول → be submitted، من غير is أو will."],
    ["It is essential that every student ___ the safety rules.", "follow", ["follows", "following", "followed"], "Subjunctive بعد it is essential that", "في الأسلوب ده الفعل بيفضل مصدر مجرد حتى مع every student → follow، مش follows."],
    ["The doctor recommended that she ___ more water.", "drink", ["drinks", "drank", "drinking"], "Subjunctive بعد recommend that", "recommend/advise/suggest that + المصدر المجرد → drink."],
    ["The committee demanded that he ___ from the meeting.", "be excluded", ["is excluded", "was excluded", "excludes"], "Subjunctive في المبني للمجهول = be + p.p.", "بعد demand that بنستخدم be + التصريف الثالث → be excluded."],
    ["I'd rather you ___ anyone about the plan yet.", "didn't tell", ["don't tell", "not tell", "haven't told"], "I'd rather + فاعل + ماضي بسيط", "I'd rather you + past simple (didn't tell) — بنتكلم عن رغبة في الحاضر بأسلوب الماضي."],
    ["It's high time we ___ this project.", "finished", ["finish", "will finish", "have finish"], "It's high time + ماضي بسيط", "التعبير معناه: الوقت فات ولازم نخلّص — فبياخد الماضي البسيط finished."],
    ["Suppose he ___ late again — what would you do?", "were", ["is", "will be", "has been"], "Suppose + ماضي بسيط في الافتراض", "الافتراض الخيالي بياخد were مع كل الضمائر: Suppose he were late."],
    ["The rules require that all visitors ___ their IDs.", "show", ["shows", "showed", "showing"], "Subjunctive بعد require that", "require that + مصدر مجرد → show، مهما كان الفاعل جمع أو مفرد."],
    ["He suggested that we ___ the meeting until Friday.", "postpone", ["postponed", "postpones", "to postpone"], "Subjunctive بعد suggest that", "suggest that + مصدر مجرد → postpone، من غير to."],
    ["If only I ___ more attention in class last year!", "had paid", ["paid", "pay", "would pay"], "If only + ماضي تام للندم على الماضي", "الندم على السنة اللي فاتت → If only + had + p.p. (had paid)."],
  ],
  modalDeductionPast: [
    ["The lights are off and the car is gone — they ___ already left.", "must have", ["can't have", "should have", "needn't have"], "must have + p.p. = استنتاج قوي في الماضي", "الدليل واضح (نور مقفول وعربية مش موجودة) → استنتاج قوي إنهم سافروا: must have left."],
    ["He ___ have finished so quickly; the exam was two hours long.", "can't", ["mustn't", "shouldn't", "needn't"], "can't have + p.p. = مستحيل حصل", "امتحان ساعتين ومستحيل يخلص بالسرعة دي → can't have finished."],
    ["She looks upset. She ___ have heard the news.", "might", ["must", "can't", "should"], "might have = احتمال", "مفيش دليل قاطع، فبنقول احتمال → might have heard."],
    ["You ___ have told me you were coming — I would have cooked.", "should", ["must", "can't", "needn't"], "should have + p.p. = كان المفروض", "عتاب على حاجة ما حصلتش: كان المفروض تقولي → should have told."],
    ["We ___ have booked a table; the restaurant was half empty.", "needn't", ["mustn't", "shouldn't", "couldn't"], "needn't have + p.p. = عملناها وماكانش ليها لزوم", "حجزنا والحجز ماكانش ضروري → needn't have booked."],
    ["The thief ___ have entered through the window; it was locked all night.", "couldn't", ["mustn't", "needn't", "shouldn't"], "couldn't have = مستحيل", "الشباك كان مقفول طول الليل → مستحيل يدخل منه: couldn't have entered."],
    ["I ___ have left my phone at home — I remember using it here.", "can't", ["must", "might", "should"], "can't have = غير ممكن", "لو استخدمته هنا يبقى مستحيل يكون نسيته في البيت → can't have left."],
    ["They ___ have arrived by now; the flight took off on time.", "should", ["must", "can't", "needn't"], "should have + p.p. = متوقع حصوله", "ده توقع مبني على معطى (الطيارة أقلعت في وقتها) → should have arrived."],
    ["He ___ have been tired — he had slept for ten hours.", "can't", ["must", "should", "might"], "can't have + p.p. = استنتاج بالاستبعاد", "نام ١٠ ساعات يبقى مستحيل يكون تعبان → can't have been tired."],
    ["The road is wet. It ___ have rained during the night.", "must", ["can't", "shouldn't", "needn't"], "must have + p.p. = دليل قوي", "الطريق مبلول دليل قوي على المطر → must have rained."],
  ],
  gerundMeaning: [
    ["He stopped ___ two years ago, and he's been healthier since.", "smoking", ["to smoke", "smoke", "smoked"], "stop + ing = بطل، stop + to = وقف عشان يعمل حاجة", "المعنى: بطل السجاير من سنتين → stopped smoking. لو قلنا stopped to smoke يبقى وقف عشان يدخّن!"],
    ["On the way home, he stopped ___ some bread.", "to buy", ["buying", "buy", "bought"], "stop + to + مصدر = وقف عشان يعمل حاجة", "هنا وقف في السكة بقصد شراء العيش → stopped to buy."],
    ["I'll never forget ___ my first teacher.", "meeting", ["to meet", "meet", "met"], "forget + ing = افتكر حاجة حصلت", "الحدث حصل بالفعل وفاكره → forget meeting. forget to meet معناها ينسى يعمل حاجة لسه."],
    ["Don't forget ___ the door before you leave.", "to lock", ["locking", "lock", "locked"], "forget + to + مصدر = ينسى يعمل حاجة", "المطلوب مهمة مستقبلية → remember to do = يفتكر يعملها."],
    ["I remember ___ the letter, but I can't find the receipt.", "posting", ["to post", "post", "posted"], "remember + ing = افتكر إنه عملها", "الحدث حصل في الماضي وفاكره → remember posting."],
    ["Please remember ___ the lights off when you go out.", "to turn", ["turning", "turn", "turned"], "remember + to + مصدر = يفتكر يعمل حاجة", "المطلوب تذكير بمهمة لسه → remember to turn."],
    ["I regret ___ you that your application was rejected.", "to inform", ["informing", "inform", "informed"], "regret + to + مصدر = بأسف إنه بيبلغ خبر", "الأسف هنا مرتبط بالتبليغ نفسه → regret to inform (أسلوب رسمي)."],
    ["She regrets ___ so rude to her sister last night.", "being", ["to be", "be", "been"], "regret + ing = نادم على حاجة حصلت", "الندم على تصرف حصل بالأمس → regrets being rude."],
    ["Try ___ the switch; maybe the light will come on.", "pressing", ["to press", "press", "pressed"], "try + ing = جرّب طريقة، try + to = حاول (وقد يفشل)", "اقتراح تجربة وسيلة → try pressing. لو قلنا try to press يبقى بيحاول بصعوبة."],
    ["He tried ___ the door, but it was too heavy.", "to open", ["opening", "open", "opened"], "try + to + مصدر = حاول", "محاولة جهدها بيبان إنها صعبة → tried to open."],
  ],
  participleClause: [
    ["___ the news, she burst into tears.", "Hearing", ["Heard", "To hear", "Hear"], "Participle clause: الفاعل واحد + الفعل بـ ing", "الفاعل في الجملتين واحد (she) والحدث أول → Hearing the news."],
    ["___ by the loud noise, the baby woke up.", "Frightened", ["Frightening", "Frighten", "To frighten"], "Participle ماضي للمجهول: p.p. في الأول", "الطفل هو اللي اتخض (مجهول) → Frightened."],
    ["___ his homework, he went out with his friends.", "Having finished", ["Finished", "Finish", "To finish"], "Having + p.p. = خلّص قبل الحركة التانية", "خلص الواجب الأول وبعدين خرج → Having finished."],
    ["The film, ___ in 2010, won three international awards.", "made", ["making", "make", "to make"], "Reduced relative clause في المجهول = p.p.", "الفيلم معمول (مجهول) → the film, made in 2010."],
    ["___ along the street, I met an old friend.", "Walking", ["Walked", "To walk", "Walk"], "Participles: الفاعل هو اللي بيمشي", "أنا اللي بمشي → Walking along the street."],
    ["___ the answer, he raised his hand immediately.", "Knowing", ["Known", "To know", "Know"], "فاعل واحد + مبني للمعلوم → -ing", "هو عارف الإجابة → Knowing the answer."],
    ["The students, ___ the instructions carefully, started the test.", "having read", ["read", "reading read", "to read"], "Having + p.p. بترتيب الأحداث", "قرأوا التعليمات الأول ثم بدأوا → having read."],
    ["___ from a long illness, he returned to work slowly.", "Recovering", ["Recovered", "Recover", "To recover"], "الفاعل نفسه في العبارة والجملة", "هو بيتعافى (معلوم) → Recovering."],
    ["___ the results, the team celebrated all night.", "Having announced", ["Announced", "Announce", "To announce"], "Having + p.p. = بعد إعلان النتائج", "الفريق هو اللي أعلن (معلوم) والحدث الأول → Having announced."],
    ["Anything ___ after 6 p.m. will be processed tomorrow.", "received", ["receiving", "receive", "to receive"], "بعد anything في المجهول بنستخدم p.p.", "أي حاجة بتُستلم (مجهول) → anything received."],
  ],
};

const HARD_VOCAB: Record<string, Item[]> = {
  registerFormal: [
    ["Choose the most formal version: \"I want to ask about the job.\"", "I am writing to enquire about the position.", ["I wanna ask about the job.", "Can I ask about the job?", "Tell me about the job."], "الإيميل الرسمي: I am writing to enquire…", "في المراسلات الرسمية بنستخدم am writing to enquire / regarding، ونبعد عن wanna و can I و Tell me."],
    ["Choose the most formal version: \"Sorry, I can't come.\"", "Unfortunately, I am unable to attend.", ["Sorry, no way I'm coming.", "I can't come, sorry.", "Bad news — I won't be there."], "الاعتذار الرسمي: unfortunately + am unable to", "unable to أرقى من can't، و unfortunately بتفتح الاعتذار بلطف."],
    ["Choose the most formal version: \"Send me the file fast.\"", "Please forward the document at your earliest convenience.", ["Send me the file now.", "Give me the file quickly.", "I need the file — fast."], "الأسلوب الرسمي بيطلب بلطف ومع دقة زمنية", "at your earliest convenience صيغة مهذبة، و forward أدق من send في سياق العمل."],
    ["Choose the most formal version: \"The plan has a lot of problems.\"", "The proposal presents several significant issues.", ["The plan is a mess.", "There are loads of problems with the plan.", "The plan is really bad."], "الرسمي بيستبدل العامي بوصف دقيق", "presents several significant issues بدل a lot of problems / a mess."],
    ["Choose the most formal version: \"We're going to talk about it later.\"", "We will discuss the matter at a later stage.", ["We'll chat about it later.", "We'll sort it out later.", "We can talk later, yeah?"], "الرسمي: discuss the matter at a later stage", "بنبعد عن chat / sort out / yeah في المراسلات الرسمية."],
    ["Choose the most formal version: \"Your idea is good but needs work.\"", "Your proposal is promising but requires further development.", ["Your idea is nice but not great.", "Good idea — needs fixing though.", "It's okay, but no."], "الرسمي بيدعم ويوجه في نفس الوقت", "promising but requires further development أسلوب مهني متوازن."],
    ["Choose the most formal version: \"I don't agree with you.\"", "I am afraid I cannot agree with that assessment.", ["No, you're wrong.", "I don't agree at all.", "That's nonsense."], "الرفض المهذب: I am afraid I cannot agree", "I am afraid + النفي بتخفف الرفض وتحافظ على الرسمية."],
    ["Choose the most formal version: \"Ask the manager about it.\"", "I suggest that you consult the manager regarding this matter.", ["Go ask the manager.", "Ask them about it, okay?", "The manager knows — ask him."], "الرسمي: consult + regarding this matter", "consult أرقى من ask، و regarding بدل about it."],
  ],
  writingParaphrase: [
    ["\"Only a few students passed the test.\" — Choose the closest meaning.", "Most students failed the test.", ["All the students passed.", "Nobody passed the test.", "The test was easy for most students."], "few = عدد قليل جدًا", "لو نجح عدد قليل، يبقى الأغلب رسب — ده نفس المعنى بصيغة تانية."],
    ["\"The meeting was postponed because of the storm.\" — Choose the closest meaning.", "The meeting was moved to a later time.", ["The meeting was cancelled.", "The meeting started early.", "The meeting was shortened."], "postpone = يأجّل (مش يلغي)", "postponed معناها اتأجلت، والفرق كبير بينها وبين cancelled (اتلغت)."],
    ["\"She is far more experienced than her colleagues.\" — Choose the closest meaning.", "Her colleagues have much less experience than she does.", ["Her colleagues are more experienced.", "They all have similar experience.", "She has less experience than them."], "far more = فرق كبير", "الفرق الكبير في الخبرة ينفع نعبر عنه من الجهة التانية بـ much less."],
    ["\"The shop is not as crowded as it used to be.\" — Choose the closest meaning.", "The shop used to be busier.", ["The shop is busier now.", "The shop is always crowded.", "The shop has closed."], "not as ... as = أقل من", "لو مش زحمة زي الأول، يبقى زمان كانت أكثر ازدحامًا."],
    ["\"He hasn't stopped working since he arrived.\" — Choose the closest meaning.", "He is still working.", ["He stopped working when he arrived.", "He has just arrived and started.", "He never works."], "hasn't stopped since = لسه مستمر", "النفي + since معناه إن الفعل مستمر لحد الآن."],
    ["\"I'd rather you didn't mention it to anyone.\" — Choose the closest meaning.", "I would prefer you to keep it secret.", ["You must tell everyone.", "I don't mind who you tell.", "I will mention it myself."], "I'd rather + didn't = تفضيل", "التعبير طلب مهذب بالسرية، مش منع أو إلزام."],
    ["\"Unless you revise, you'll fail.\" — Choose the closest meaning.", "You will fail if you don't revise.", ["You will fail even if you revise.", "Revising is optional.", "You have already failed."], "Unless = if not", "Unless you revise = If you don't revise — لاحظ عكس المعنى مع النفي."],
    ["\"The book is worth reading twice.\" — Choose the closest meaning.", "The book deserves a second reading.", ["The book is twice as expensive.", "The book is hard to read.", "The book was read by two people."], "worth + ing = يستحق", "worth reading twice معناها تستاهل تتقرأ تاني، مش عن السعر أو عدد القراء."],
  ],
  pronounReference: [
    ["Sara told Mona that she had won the prize. Who is 'she'?", "Mona", ["Sara", "The teacher", "Nobody"], "الضمير بيرجع لأقرب فاعل منطقي", "في التركيب tell + شخص + that، الضمير بيرجع غالبًا على الشخص اللي اتبلغ. عشان كده في الكتابة بنوضّح بالاسم."],
    ["The manager asked Ali to send the report, but he forgot. Who forgot?", "Ali", ["The manager", "The report", "Nobody"], "الضمير بيرجع على الشخص المكلَّف بالمهمة", "أقرب فاعل للمهمة هو Ali، والضمير he بيرجع له. الوضوح في الكتابة بيحتاج تكرار الاسم."],
    ["They told the students that their results were ready. Whose results?", "The students'", ["The teachers'", "The school's", "Nobody's"], "their بيرجع على الجمع الأقرب", "the students هي الجمع الأقرب → their results = نتايج الطلبة."],
    ["The dog chased the cat until it ran under the car. What ran under the car?", "The cat", ["The dog", "The car", "A child"], "الضمير بيرجع على المفاجئ اللي يهرب", "منطقيًا اللي بيهرب هو القطة، والضمير it بيرجع لها. الكتابة الواضحة تستبدله بالاسم."],
    ["When the teacher met the parent, she explained the new system. Who explained?", "The teacher", ["The parent", "The student", "The system"], "سياق الفعل بيحدد الفاعل", "شرح النظام من دور المعلم → she = teacher. لو كان الكلام عن شكوى الوالد لكان المعنى مختلف."],
    ["Adam and his brother went to the club, but he forgot his card. Who forgot the card?", "Adam", ["His brother", "Their father", "The club manager"], "ترتيب الأسماء بيحدد المرجع", "الاسم الأول هو المرجع الافتراضي للضمير المفرد he — وده سبب أهمية الوضوح."],
    ["The company changed its policy, and the staff welcomed it. What does 'it' refer to?", "The policy change", ["The company", "The staff", "The welcome"], "it بيرجع على الحدث/الشيء", "الضمير it بيرجع على التغيير في السياسة، مش على الشركة (اللي هي its)."],
    ["Mona visited Hana after she finished work. Who finished work first?", "Mona", ["Hana", "Both together", "Neither"], "after + ماضي تام بيحدد الأسبق", "الحدث الأسبق هو اللي خلص شغل أول، والاسم الأول هو المرجع الافتراضي — وده اللي بيتوضح بالاسم في الكتابة الجيدة."],
  ],
};

type Passage = { text: string; q: { prompt: string; correct: string; distractors: string[]; idea: string; explanation: string }[] };

const PASSAGES: Passage[] = [
  {
    text: "When the school library closed for repairs, the teachers expected reading scores to drop. Instead, they started a book swap in the corridor: students brought a book and took another. Within a month, borrowing had doubled and scores had risen slightly.",
    q: [
      { prompt: "What surprised the teachers?", correct: "Reading actually improved during the closure.", distractors: ["The library reopened early.", "Students stopped reading completely.", "Scores remained exactly the same."], idea: "Inference: النتيجة عكس التوقع", explanation: "النص بيقول expected scores to drop وبدل كده scores had risen — يعني النتيجة عكست التوقع." },
      { prompt: "Why did borrowing increase?", correct: "Students exchanged books with each other.", distractors: ["The library bought new books.", "Teachers gave marks for reading.", "Books became cheaper to buy."], idea: "Cause and effect في النص", explanation: "السبب المذكور هو book swap: الطالب بيجيب كتاب وبياخد غيره، فالإعارة زادت." },
      { prompt: "The word 'swap' in the text is closest in meaning to ___.", correct: "exchange", distractors: ["sell", "borrow permanently", "print"], idea: "معنى كلمة من السياق", explanation: "book swap = تبادل كتب: هات كتاب وخد كتاب، يعني exchange." },
    ],
  },
  {
    text: "Omar runs a small bakery. He opens at seven, but he begins preparing dough at four in the morning. He says the first hour, when the street is silent, is when he does his best thinking about new recipes.",
    q: [
      { prompt: "Why does Omar start so early?", correct: "He needs quiet time to prepare and think.", distractors: ["Customers arrive at four.", "He closes the shop early.", "His staff finish before dawn."], idea: "Detail + purpose", explanation: "النص بيقول أول ساعة والشارع ساكت هي وقت أفضل تفكير، ومعاها تحضير العجين — الاتنين سببوا البداية المبكرة." },
      { prompt: "What can we infer about Omar's work style?", correct: "He values quiet and reflection.", distractors: ["He dislikes cooking.", "He works only three days a week.", "He depends entirely on staff."], idea: "Inference من التفاصيل", explanation: "اختياره لساعة السكون للتفكير يدل إنه يقدّر الهدوء والتأمل في شغله." },
      { prompt: "The word 'silent' contrasts with ___.", correct: "noisy", distractors: ["early", "bright", "tired"], idea: "التباين الدلالي", explanation: "silent عكسها noisy — النص بيقارن هدوء الفجر بضجة النهار." },
    ],
  },
  {
    text: "Nour practised the piano for only twenty minutes a day, but she never missed a day. Her teacher believed that consistency beats intensity: a short daily session trains the fingers better than one long session at the weekend.",
    q: [
      { prompt: "What is the teacher's main belief?", correct: "Daily practice is more effective than long occasional practice.", distractors: ["Long sessions are always best.", "Practice is unnecessary.", "Weekend practice is enough."], idea: "Main idea: الفكرة الأساسية", explanation: "الجملة الأخيرة بتلخص رأي المدرس: consistency beats intensity — الانتظام أهم من الطول." },
      { prompt: "What does 'consistency beats intensity' mean here?", correct: "Regular effort works better than short bursts of hard work.", distractors: ["Hard work is always useless.", "Playing fast is better.", "Practice should be avoided."], idea: "تفسير تعبير مجازي", explanation: "consistency = الانتظام، intensity = الشدة. الجملة بتفضل الانتظام اليومي على مجهود متقطع." },
      { prompt: "Which detail supports the teacher's view?", correct: "She never missed a day of practice.", distractors: ["She practised for six hours.", "She performed at a concert.", "She bought a new piano."], idea: "دليل يدعم الفكرة", explanation: "الانتظام اليومي (لا يوم فاتت) هو الدليل العملي على فكرة الانتظام." },
    ],
  },
  {
    text: "The city added 200 bicycles for students last year. At first, only 40 students used them. After the school offered a small discount on bus cards for cyclists, numbers jumped to 130 within six weeks, and traffic outside the schools eased noticeably.",
    q: [
      { prompt: "What caused the rise in bicycle use?", correct: "A financial incentive for cyclists.", distractors: ["The buses stopped working.", "The bicycles became free.", "Traffic increased first."], idea: "Cause and effect", explanation: "النص ربط الزيادة بـ discount على كارت الأتوبيس، يعني حافز مادي." },
      { prompt: "What was a secondary result?", correct: "Less traffic near the schools.", distractors: ["More accidents.", "More buses purchased.", "Fewer students enrolled."], idea: "نتيجة غير مباشرة", explanation: "الجملة الأخيرة: traffic eased noticeably — يعني الزحمة خفت." },
      { prompt: "What can be inferred about the first attempt?", correct: "Providing bicycles alone was not enough.", distractors: ["Bicycles were unpopular for years.", "The discount failed.", "Students disliked cycling."], idea: "Inference: الحاجة لمحفّز", explanation: "الأرقام كانت قليلة قبل الحافز، وبعد الحافز زادت — يعني توفير العجل لوحده ماكانش كافي." },
    ],
  },
  {
    text: "Layla failed her first driving test because she was too nervous. Instead of repeating the same route, her father took her to quiet roads and made her talk aloud while driving. A month later she passed with one minor error.",
    q: [
      { prompt: "What was Layla's main problem?", correct: "She was anxious during the test.", distractors: ["She did not know the rules.", "She hated driving.", "The car was broken."], idea: "سبب المشكلة", explanation: "النص صرّح إنها كانت too nervous، وده سبب الرسوب." },
      { prompt: "Why did talking aloud help?", correct: "It made driving feel less stressful and more controlled.", distractors: ["It improved her eyesight.", "The examiner liked it.", "It made the car faster."], idea: "فهم الأثر النفسي", explanation: "الكلام بصوت عالي على الطرق الهادية قلّل التوتر وركّز انتباهها على المهارات." },
      { prompt: "Which best describes the father's approach?", correct: "Practical and gradual.", distractors: ["Strict and fast.", "Ignoring the problem.", "Theoretical only."], idea: "وصف أسلوب من النص", explanation: "طريق هادي + تدريب متدرّج شهر كامل = أسلوب عملي تدريجي." },
    ],
  },
  {
    text: "Many students believe that studying longer always means learning more. Research on memory suggests the opposite: short sessions spread over days, with self-testing, produce stronger recall than three hours of rereading notes.",
    q: [
      { prompt: "What does the research suggest?", correct: "Spaced practice with self-testing improves memory.", distractors: ["Longer study always works better.", "Rereading notes is the only method.", "Memory cannot be trained."], idea: "Main idea: التعلّم المتباعد", explanation: "النص بيقول sessions spread over days + self-testing أفضل من إعادة قراءة الملاحظات لساعات." },
      { prompt: "The word 'recall' is closest in meaning to ___.", correct: "remembering", distractors: ["forgetting", "explaining", "copying"], idea: "معنى من السياق", explanation: "recall = استرجاع المعلومة من الذاكرة." },
      { prompt: "What can be inferred about rereading notes?", correct: "It feels productive but is less effective.", distractors: ["It is the best possible method.", "It harms memory.", "It is never used by students."], idea: "Inference من المقارنة", explanation: "النص بيقول التلخيص الذاتي والتباعد أقوى، يعني إعادة القراءة أقل فعالية رغم إنها بتدي إحساس بالإنتاجية." },
    ],
  },
  {
    text: "The factory replaced two old machines with one modern unit. Production stayed the same, but electricity use dropped by a third and repairs became rare. The manager said the real saving was not in speed but in predictability.",
    q: [
      { prompt: "What stayed unchanged?", correct: "The amount produced", distractors: ["Electricity use", "The number of repairs", "The number of machines"], idea: "تفصيل رقمي", explanation: "النص: Production stayed the same — الإنتاج ما اتغيرش." },
      { prompt: "What does the manager mean by 'predictability'?", correct: "Fewer unexpected breakdowns", distractors: ["Faster machines", "More workers", "Cheaper materials"], idea: "تفسير كلمة رسمية", explanation: "predictability مرتبطة بإن الأعطال بقت نادرة، يعني جدول الشغل بقى مضمون." },
      { prompt: "What is the main benefit described?", correct: "Lower costs and greater reliability", distractors: ["Higher production speed", "More employees", "A new factory building"], idea: "تلخيص المنفعة الرئيسية", explanation: "كهرباء أقل + إصلاحات أقل = تكلفة أقل وموثوقية أعلى." },
    ],
  },
  {
    text: "Volunteers cleaned a stretch of the river every Saturday for a year. Plastic collected fell by half, but the volunteers insisted the real change was social: families began organising their own clean-up days without being asked.",
    q: [
      { prompt: "What does 'the real change was social' mean?", correct: "People started taking action on their own.", distractors: ["The river became safe to drink.", "The volunteers stopped working.", "The government paid for everything."], idea: "فهم معنى الجملة في السياق", explanation: "الدليل بعد النقطتين: عائلات بدأت تنظّم أيام تنظيف بنفسها — يعني سلوك المجتمع اتغير." },
      { prompt: "What was the measurable result?", correct: "Plastic waste dropped by 50%.", distractors: ["The river dried up.", "Volunteers left the city.", "Plastic increased slightly."], idea: "استخراج رقم من النص", explanation: "النص قال Plastic collected fell by half — يعني النص." },
      { prompt: "What lesson can be inferred?", correct: "Consistent local action can inspire others.", distractors: ["Only governments can solve problems.", "Cleaning once is enough.", "Volunteering is easy."], idea: "Inference: الأثر غير المباشر", explanation: "استمرارية العمل التطوعي خلت ناس تانية تبدأ من نفسها — ده الأثر الاجتماعي." },
    ],
  },
  {
    text: "A café in Alexandria introduced a 'silent hour' from nine to ten every morning. Customers were asked to keep phones on silent and conversations low. Regulars say they come earlier now because they can finally read or work without distraction.",
    q: [
      { prompt: "Why do regulars arrive earlier?", correct: "The silent hour gives them a distraction-free time.", distractors: ["Prices are lower in the morning.", "The café opens later.", "Phones are not allowed at all."], idea: "سبب مذكور صريحًا", explanation: "النص: they come earlier because they can read or work without distraction." },
      { prompt: "What is NOT a rule during the silent hour?", correct: "Customers must switch off their phones completely.", distractors: ["Keep phones on silent.", "Keep conversations low.", "Avoid distracting others."], idea: "تفصيل دقيق: silent ≠ off", explanation: "النص بيقول keep phones on silent، مش إنهم لازم يقفلوا الموبايل تمامًا." },
      { prompt: "The word 'distraction' is closest in meaning to ___.", correct: "something that takes your attention away", distractors: ["a loud argument", "a free drink", "a quiet place"], idea: "معنى الكلمة من السياق", explanation: "distraction = حاجة تشتت الانتباه، وده اللي اتمنع في الساعة الهادية." },
    ],
  },
  {
    text: "To reduce food waste, a supermarket began selling 'odd-shaped' vegetables at lower prices. Some customers complained about the appearance at first, but once the vegetables were placed beside the regular ones with a clear label, sales doubled within a month.",
    q: [
      { prompt: "What made customers accept the vegetables?", correct: "Clear labelling and side-by-side display.", distractors: ["A discount of 90%.", "Free recipes.", "The vegetables looked perfect."], idea: "السبب الحقيقي للتحول", explanation: "النص ربط المضاعفة في المبيعات بالوضع جنب الخضار العادي + لافتة واضحة." },
      { prompt: "What was the original goal?", correct: "Cutting down food waste.", distractors: ["Increasing prices.", "Closing the store.", "Selling fewer vegetables."], idea: "الهدف من النص", explanation: "الجملة الأولى: To reduce food waste — ده الغرض الأساسي." },
      { prompt: "What does the example show about consumer behaviour?", correct: "Presentation influences what people buy.", distractors: ["Price never matters.", "People never change their minds.", "Labels are unnecessary."], idea: "استخلاص درس من الحالة", explanation: "نفس المنتج اتقبل بشكل أفضل لما طريقة عرضه اتغيرت — العرض بيأثر على الشراء." },
    ],
  },
];

const LISTENING: { text: string; q: { prompt: string; correct: string; distractors: string[]; idea: string; explanation: string }[] }[] = [
  {
    text: "You hear a teacher: \"Right, before we start — if you haven't handed in last week's sheet, do it now, not at the end. And keep the books closed until I say otherwise.\"",
    q: [
      { prompt: "What does the speaker want first?", correct: "Students to submit last week's work immediately.", distractors: ["Students to open their books.", "Students to leave the room.", "Students to start the test."], idea: "Listening: ترتيب التعليمات", explanation: "الطلب الأول واضح: do it now — تسليم ورقة الأسبوع اللي فات فورًا." },
      { prompt: "What does 'until I say otherwise' mean?", correct: "Keep the books closed until I give permission.", distractors: ["Open the books whenever you like.", "You may never open the books.", "Close the books at the end."], idea: "تعبير شرطي في الكلام", explanation: "otherwise = غير كده، يعني لحد ما أقول غير كلامي ده." },
      { prompt: "What is the speaker's tone?", correct: "Firm but organised.", distractors: ["Angry and confused.", "Joking and relaxed.", "Uncertain about the plan."], idea: "نبرة المتحدث", explanation: "أوامر قصيرة ومنظمة (before we start, right, do it now) بتدي نبرة حازمة ومنظمة." },
    ],
  },
  {
    text: "You hear a phone message: \"Hi, it's Rania. I can't make it at six — the plumber's coming. Let's say seven thirty at the same place, and could you bring the folder I left on your desk?\"",
    q: [
      { prompt: "Why is Rania changing the time?", correct: "She has to wait for a repair worker.", distractors: ["She is ill.", "She forgot the place.", "She is meeting someone else first."], idea: "سبب التغيير", explanation: "the plumber's coming = سباك جاي، فهي مضطرة تأجل." },
      { prompt: "What must the listener bring?", correct: "A folder left on their desk.", distractors: ["A folder from Rania's desk.", "The plumber's tools.", "A copy of the bill."], idea: "ملكية الأشياء في الاستماع", explanation: "the folder I left on your desk = المجلد اللي أنا سيبته على مكتبك — يعني هو على مكتب المستمع." },
      { prompt: "What is the new meeting time?", correct: "7:30", distractors: ["6:00", "7:00", "8:30"], idea: "أرقام في الاستماع", explanation: "let's say seven thirty = ٧:٣٠." },
    ],
  },
  {
    text: "You hear a shop assistant: \"I'm afraid this model's out of stock until Thursday. I can reserve one for you now, or if you're in a hurry, the display unit is 15% off.\"",
    q: [
      { prompt: "What is the problem?", correct: "The item is temporarily unavailable.", distractors: ["The shop is closed.", "The item is too expensive.", "The model is discontinued forever."], idea: "المشكلة الأساسية", explanation: "out of stock until Thursday = غير متوفر لحد الخميس." },
      { prompt: "What is the second option offered?", correct: "Buying the display item at a discount.", distractors: ["Coming back next month.", "Ordering online.", "Borrowing the item."], idea: "خيارين متضادين", explanation: "الخيار التاني: display unit بـ 15% خصم لو مستعجل." },
      { prompt: "The phrase 'in a hurry' means ___.", correct: "needing something quickly", distractors: ["wanting a refund", "being late for a train", "feeling confused"], idea: "تعبير شائع", explanation: "in a hurry = مستعجل، فالخيار التاني مناسب للسرعة." },
    ],
  },
  {
    text: "You hear a student: \"I revised everything on the list except the last two chapters — I thought they wouldn't come up. Of course, the essay question was about exactly those.\"",
    q: [
      { prompt: "What did the student do wrong?", correct: "They skipped material they assumed would not be tested.", distractors: ["They revised everything except nothing.", "They arrived late to the exam.", "They forgot their notes at home."], idea: "استنتاج من الاعتراف", explanation: "الطالب استبعد فصلين ظنًا إنهم مش هيجوا، والسؤال جه منهم — إذن الخطأ في افتراضه." },
      { prompt: "What was the essay question about?", correct: "The chapters the student did not revise.", distractors: ["The first chapter only.", "A topic never studied.", "The student's own notes."], idea: "تفصيل دقيق", explanation: "the essay question was about exactly those — الفصول اللي اتخطّت." },
      { prompt: "The speaker's tone is ___.", correct: "self-critical and slightly ironic", distractors: ["proud and cheerful", "completely confused", "completely calm"], idea: "نبرة الكلام", explanation: "\"Of course...\" هنا سخرية من النفس، مع اعتراف بالغلط." },
    ],
  },
  {
    text: "You hear a manager: \"Thanks for the draft. It's clear, but it's twice as long as it needs to be. Cut the background section to three lines and put the recommendation at the top.\"",
    q: [
      { prompt: "What is the main criticism?", correct: "The draft is too long.", distractors: ["The draft is inaccurate.", "The draft is too short.", "The draft lacks an introduction."], idea: "النقد الأساسي", explanation: "twice as long as it needs to be = ضعف الطول المطلوب." },
      { prompt: "What change is requested at the start?", correct: "Moving the recommendation to the beginning.", distractors: ["Deleting the recommendation.", "Adding a summary at the end.", "Rewriting the title."], idea: "تعليمات الترتيب", explanation: "put the recommendation at the top = التوصية تروح أول المستند." },
      { prompt: "What should happen to the background?", correct: "It should be shortened to three lines.", distractors: ["It should be expanded.", "It should be deleted completely.", "It should be moved to the end."], idea: "تقليل مش حذف", explanation: "Cut ... to three lines = اختصرها لثلاثة سطور، مش امسحها." },
    ],
  },
  {
    text: "You hear an announcement at the station: \"The 9:15 to Alexandria will leave from platform 4 instead of platform 2. Passengers for the 9:40 service should remain in the main hall until further notice.\"",
    q: [
      { prompt: "What changed for the 9:15 train?", correct: "Its platform.", distractors: ["Its departure time.", "Its destination.", "Its ticket price."], idea: "تفاصيل متغيرة في الإعلان", explanation: "الجملة بتقول from platform 4 instead of 2 — يعني المنصة اتغيرت." },
      { prompt: "What should 9:40 passengers do?", correct: "Wait in the main hall.", distractors: ["Go to platform 4.", "Leave the station.", "Buy new tickets."], idea: "تعليمات لحظية", explanation: "remain in the main hall until further notice — يفضلوا في الصالة الرئيسية." },
      { prompt: "What does 'until further notice' imply?", correct: "More information will come later.", distractors: ["The service is cancelled forever.", "No announcement will be made.", "Passengers must decide alone."], idea: "تعبير إداري", explanation: "until further notice = لحد إشعار آخر، يعني في تحديث جاي." },
    ],
  },
  {
    text: "You hear a friend: \"You know what, I was going to buy the expensive one, but the assistant talked me out of it. Same features, half the price — glad I listened.\"",
    q: [
      { prompt: "What did the assistant do?", correct: "Persuaded the speaker not to buy the expensive item.", distractors: ["Sold the expensive item.", "Refused to help.", "Raised the price."], idea: "phrasal verb: talk out of", explanation: "talk someone out of something = يقنعه ما يعملهاش، هنا ما يشتريش الغالي." },
      { prompt: "How does the speaker feel now?", correct: "Satisfied with the decision.", distractors: ["Regretful.", "Confused.", "Angry at the assistant."], idea: "نبرة الرضا", explanation: "glad I listened = مبسوط إني سمعت الكلام." },
      { prompt: "What was the difference between the items?", correct: "The price, not the features.", distractors: ["The features, not the price.", "The colour only.", "The brand only."], idea: "مقارنة بين عنصرين", explanation: "Same features, half the price — نفس المميزات ونص السعر." },
    ],
  },
  {
    text: "You hear a coach: \"You're strong enough to lift it — that's not the issue. Your feet are too close together. Widen your stance, and the weight will feel lighter immediately.\"",
    q: [
      { prompt: "What is the real problem?", correct: "The position of the feet.", distractors: ["Lack of strength.", "The weight of the bar.", "The speed of lifting."], idea: "تصحيح السبب الحقيقي", explanation: "المدرب قال strength مش المشكلة، والمشكلة في وضع القدمين." },
      { prompt: "What result does the coach predict?", correct: "The lift will feel easier with a wider stance.", distractors: ["The weight will increase.", "The exercise should stop.", "The bar will break."], idea: "سبب ونتيجة", explanation: "Widen your stance → the weight will feel lighter." },
      { prompt: "The coach's tone is ___.", correct: "encouraging and corrective", distractors: ["sarcastic", "indifferent", "angry"], idea: "نبرة المدرب", explanation: "بيطمن (You're strong enough) ويوجّه بتصحيح محدد — نبرة مشجعة ومصححة." },
    ],
  },
];

const WRITING_ORDER: Item[] = [
  ["Choose the best order: (1) although (2) he was tired (3) he finished (4) the report", "Although he was tired, he finished the report.", ["He finished although the report he was tired.", "The report although he finished he was tired.", "Although he finished the report, he was tired."], "Although + جملة كاملة في الأول", "التركيب الصح: Although + فاعل + فعل، ثم الجملة الرئيسية. الاختيار الأخير بيقلب المعنى."],
  ["Choose the best order: (1) not only (2) did she apologise (3) but (4) she also offered help", "Not only did she apologise, but she also offered help.", ["Not only she apologised, but did she also offered help.", "She not only did apologise but also she offered help.", "Not only did she apologised but she also offer help."], "Not only + قلب + but also", "بعد Not only بنقلب الفعل المساعد (did she apologise)، وبعد but also بنرجع الترتيب العادي."],
  ["Choose the best order: (1) the more (2) you practise (3) the better (4) you become", "The more you practise, the better you become.", ["The better you practise, the more you become.", "You practise the more, you become the better.", "The more you become, the better you practise."], "The + مقارنة، the + مقارنة", "التركيب الثابت: The more + جملة، the better + جملة، وكل جزء بيعكس التاني منطقيًا."],
  ["Choose the best order: (1) it was not until (2) midnight (3) that (4) he arrived", "It was not until midnight that he arrived.", ["It was until not midnight that he arrived.", "Not until midnight it was that he arrived.", "It was not until he arrived that midnight."], "Cleft: It was not until ... that ...", "التركيب التأكيدي بيحط الزمن بعد not until، وبعدها that + الجملة الكاملة."],
  ["Choose the best order: (1) having (2) read the report (3) she (4) called a meeting", "Having read the report, she called a meeting.", ["Having she read the report, called a meeting.", "Read having the report, she called a meeting.", "She having read the report called a meeting."], "Having + p.p. في الأول", "لما حدثين بنفس الفاعل، الأول يتحول لـ Having + p.p. وبعد فاصلة الجملة التانية."],
  ["Choose the best order: (1) it is (2) the detail (3) that (4) matters most", "It is the detail that matters most.", ["It the detail is that matters most.", "The detail it is that matters most.", "It is that the detail matters most."], "Cleft للتأكيد على الفاعل", "It is + الشيء المؤكَّد + that + باقي الجملة."],
  ["Choose the best order: (1) such (2) was (3) the noise (4) that we could not sleep", "Such was the noise that we could not sleep.", ["Such the noise was that we could not sleep.", "The noise such was that we could not sleep.", "Such was that the noise we could not sleep."], "Such في الأول + قلب", "Such + was + الاسم + that — تركيب تأكيدي معناه الصوت كان لدرجة إننا ما قدرناش ننام."],
  ["Choose the best order: (1) no sooner (2) had we sat down (3) than (4) the phone rang", "No sooner had we sat down than the phone rang.", ["No sooner we had sat down than rang the phone.", "No sooner had we sat than down the phone rang.", "Than had we sat down no sooner the phone rang."], "No sooner... than + ماضي تام مقلوب", "التركيب: No sooner + had + فاعل + p.p. + than + ماضي بسيط."],
];

const WRITING_PUNCT: Item[] = [
  ["Choose the correct punctuation: \"We had two options accept the deal or walk away\"", "We had two options: accept the deal or walk away.", ["We had two options, accept the deal or walk away.", "We had two options; accept the deal, or walk away.", "We had two options - accept the deal, or, walk away."], "القولون بيقدّم تفصيل للاختيارات", "القولون (:) هو الصح لأن اللي بعده بيشرح \"two options\"."],
  ["Choose the correct punctuation: \"It was raining therefore we stayed inside\"", "It was raining; therefore, we stayed inside.", ["It was raining, therefore we stayed inside.", "It was raining therefore, we stayed inside.", "It was raining: therefore we stayed inside."], "الظرف الرابط بياخد فاصلة منقوطة قبل وفاصلة بعده", "however/therefore بتربط جملتين مستقلتين: ; therefore, ..."],
  ["Choose the correct punctuation: \"My brother who lives in Cairo is a doctor\"", "My brother, who lives in Cairo, is a doctor.", ["My brother who lives in Cairo, is a doctor.", "My brother who lives in Cairo is, a doctor.", "My brother; who lives in Cairo, is a doctor."], "Non-defining relative clause بين فاصلتين", "الجملة الوصفية غير المحددة بتتحط بين فاصلتين، عشان توضح إن عندي أخ واحد بس."],
  ["Choose the correct punctuation: \"She said I will call you tomorrow\"", "She said, \"I will call you tomorrow.\"", ["She said \"I will call you tomorrow\".", "She said, I will call you tomorrow.", "She said; \"I will call you tomorrow\"."], "الاقتباس المباشر: فاصلة + علامات تنصيص", "الكلام المباشر بين علامات تنصيص، وقبله فاصلة، والنقطة جوه التنصيص."],
  ["Choose the correct punctuation: \"Although it was late we kept working\"", "Although it was late, we kept working.", ["Although it was late we kept working.", "Although, it was late we kept working.", "Although it was, late we kept working."], "الجملة التابعة الأول ← فاصلة قبل الرئيسية", "لما الجملة اللي بتبدأ بـ Although تيجي الأول، بنحط فاصلة قبل الجملة الرئيسية."],
  ["Choose the correct punctuation: \"The results were clear and they surprised everyone\"", "The results were clear, and they surprised everyone.", ["The results were clear and, they surprised everyone.", "The results were clear; and they surprised everyone.", "The results were clear and they, surprised everyone."], "الفاصلة قبل and لما تربط جملتين كاملتين", "لما and تربط جملتين مستقلتين، الفاصلة قبلها بتوضح الفصل."],
  ["Choose the correct punctuation: \"He asked where I lived\"", "He asked where I lived.", ["He asked; where I lived.", "He asked, where I lived.", "He asked \"where I lived.\""], "السؤال غير المباشر مابياخدش علامة استفهام", "في الكلام المنقول (indirect question) الترتيب عادي ومفيش علامة استفهام في النهاية."],
  ["Choose the correct punctuation: \"Rome Italy is a beautiful city\"", "Rome, Italy, is a beautiful city.", ["Rome Italy is a beautiful city.", "Rome, Italy is a beautiful city.", "Rome Italy, is a beautiful city."], "Appositive بين فاصلتين", "اسم البلد التوضيحي بعد المدينة بيتحط بين فاصلتين."],
];

const WRITING_TRANSITION: Item[] = [
  ["The plan looked cheap. ___, the hidden costs made it expensive.", "However", ["Therefore", "Moreover", "Because"], "However = تناقض", "الجملة التانية بتعكس الأولى (رخص مقابل تكلفة مخفية غالية) → However."],
  ["He trained every day. ___, he improved quickly.", "Consequently", ["Nevertheless", "Although", "Unless"], "Consequently = نتيجة", "التدريب اليومي سبب التحسن السريع → Consequently."],
  ["The essay is well written. ___, it lacks a clear conclusion.", "Nevertheless", ["Therefore", "Similarly", "Besides"], "Nevertheless = رغم ذلك", "مدح ثم استدراك على النقص → Nevertheless."],
  ["The course is online. ___, it includes weekly live sessions.", "In addition", ["Otherwise", "Instead", "Despite"], "In addition = إضافة معلومة", "زيادة معلومة تانية عن الكورس → In addition."],
  ["Take a map with you; ___, you may get lost.", "otherwise", ["moreover", "therefore", "hence"], "otherwise = وإلا", "التحذير: لو ما اخدتش الخريطة قد تتوه → otherwise."],
  ["___ the bad weather, the match continued.", "Despite", ["Although", "Because", "However"], "Despite + اسم، Although + جملة", "بعد Despite بيجي اسم/اسم مصدر (the bad weather)، وده اللي موجود."],
  ["___ he had revised thoroughly, he felt nervous.", "Although", ["Despite", "Because of", "In spite of"], "Although + جملة كاملة", "بعدها فاعل + فعل (he had revised) → Although."],
  ["The schedule is tight. ___, we still have time for questions.", "That said", ["Thus", "Namely", "Rather"], "That said = رغم كده", "استدراك مهذب بعد الاعتراف بضيق الوقت → That said."],
  ["Prices rose sharply; ___, demand did not fall.", "however", ["consequently", "therefore", "hence"], "however = تناقض", "الأسعار زادت لكن الطلب ما قلش → however."],
  ["She spoke slowly ___ be understood by everyone.", "so as to", ["so that", "in order", "for to"], "so as to + مصدر", "قبل المصدر be بنستخدم so as to / in order to، مش so that (اللي محتاجة فاعل)."],
];

const ERROR_CORRECTION: Item[] = [
  ["Choose the correct sentence.", "She doesn't like coffee.", ["She don't like coffee.", "She not like coffee.", "She don't likes coffee."], "3rd person singular: doesn't", "مع she/he/it بنستخدم doesn't + مصدر، والفعل يفضل مجرد."],
  ["Choose the correct sentence.", "He has two brothers.", ["He have two brothers.", "He has two brother.", "He having two brothers."], "has مع المفرد الغائب", "He → has، والعدد بعد two يبقى جمع brothers."],
  ["Choose the correct sentence.", "I agree with you.", ["I am agree with you.", "I am agreeing with you.", "I agrees with you."], "agree فعل وليس صفة", "agree مش صفة فمش بنحط am قبلها، ومابتاخدش ing في المعنى ده."],
  ["Choose the correct sentence.", "They were late yesterday.", ["They was late yesterday.", "They is late yesterday.", "They been late yesterday."], "were مع الجمع", "They → were في الماضي."],
  ["Choose the correct sentence.", "She can sing well.", ["She can sings well.", "She cans sing well.", "She can singing well."], "بعد الأفعال الناقصة: مصدر مجرد", "can + مصدر مجرد → sing، ومفيش s على can."],
  ["Choose the correct sentence.", "I have seen this film.", ["I have saw this film.", "I has seen this film.", "I had saw this film."], "present perfect: have + p.p.", "have + seen (التصريف الثالث)، مش saw."],
  ["Choose the correct sentence.", "He is taller than me.", ["He is more taller than me.", "He is tallest than me.", "He is taller that me."], "المقارنة: taller than", "ممنوع more مع tall، وthan هي أداة المقارنة."],
  ["Choose the correct sentence.", "We discussed the plan.", ["We discussed about the plan.", "We discussed on the plan.", "We are discussed the plan."], "discuss مابتاخدش about", "discuss + مفعول مباشر، من غير about/on."],
  ["Choose the correct sentence.", "Every student passed.", ["Every students passed.", "All student passed.", "Every of the students passed."], "Every + مفرد", "بعد every الاسم مفرد من غير the/of."],
  ["Choose the correct sentence.", "She suggested going out.", ["She suggested to go out.", "She suggested go out.", "She suggested us to go out."], "suggest + ing", "suggest + فعل بـ ing، ومبتاخدش to + مصدر ولا مفعول شخص مباشر."],
  ["Choose the correct sentence.", "If I were you, I would wait.", ["If I was you, I would wait.", "If I am you, I would wait.", "If I were you, I will wait."], "شرط ثاني: were + would", "في الافتراض الخيالي بنستخدم were مع كل الضمائر، والنتيجة would + مصدر."],
  ["Choose the correct sentence.", "He has been working here since 2020.", ["He has been working here for 2020.", "He is working here since 2020.", "He works here since 2020."], "since + نقطة بداية، for + مدة", "2020 نقطة بداية → since، والفعل present perfect continuous للاستمرار."],
];

const CONSOLIDATION: Record<string, Item[]> = {
  ...HARD_GRAMMAR,
  ...HARD_VOCAB,
  errorCorrection: ERROR_CORRECTION,
  writingOrder: WRITING_ORDER,
  writingPunctuation: WRITING_PUNCT,
  writingTransition: WRITING_TRANSITION,
};

/* ------------------------------- engines ------------------------------- */

type Engine = { tier: string; sections: string[]; build: (r: () => number) => Raw };

const fromBanks = (bank: Record<string, Item[]>, key: string) => (r: () => number): Raw => {
  const list = bank[key] || [];
  const item = list.length ? pick(list, r) : ["No item", "x", ["y", "z"], "", ""];
  return q(item[0], item[1], item[2] || [], item[3], item[4]);
};

const ENGINES: Record<string, Engine> = {
  /* -------- easy -------- */
  pastSimple: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const [base, past, part] = pick(IRREGULAR, r);
      return q(`He ___ the bus to school yesterday.`.replace("the bus", pick(["the bus", "a taxi", "the train", "his bike"], r)), past, [base, part, `${base}s`], "الماضي البسيط للأفعال الشاذة", `الفعل ${base} في الماضي بيبقى ${past}، والتصريف الثالث ${part} بيستخدم مع have/has.`);
    },
  },
  plural: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const [one, many] = pick(PLURALS, r);
      return q(`The plural of "${one}" is ___.`, many, [`${one}s`, `${one}es`, `${one}'s`], "جمع الأسماء الشاذة", `جمع ${one} = ${many} — مش كل جمع بيتعمل بـ s.`);
    },
  },
  articleBasic: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const items: [string, string][] = [["apple", "an"], ["hour", "an"], ["university", "a"], ["island", "an"], ["umbrella", "an"], ["horse", "a"], ["egg", "an"], ["European country", "a"], ["orange", "an"], ["useful book", "a"], ["honest man", "an"], ["MP3 player", "an"]];
      const [word, art] = pick(items, r);
      return q(`She bought ___ ${word}.`, art, [art === "a" ? "an" : "a", "the", "some"], "a / an حسب الصوت مش الحرف", `بنختار ${art} حسب أول صوت في الكلمة: university بتبدأ بصوت /j/ فبتاخد a، و hour بصوت متحرك فبتاخد an.`);
    },
  },
  prepTime: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const [p, c, d] = pick(PREP_TIME, r);
      return q(p.startsWith("_") ? `We will meet ${p}.` : p, c, d, "at / on / in للزمن", "at للوقت المحدد، on لليوم والتاريخ، in للشهر/السنة/الفترة الطويلة.");
    },
  },
  comparative: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const list: [string, string][] = [["big", "bigger"], ["happy", "happier"], ["good", "better"], ["bad", "worse"], ["far", "farther"], ["expensive", "more expensive"], ["easy", "easier"], ["hot", "hotter"], ["interesting", "more interesting"], ["tall", "taller"], ["modern", "more modern"], ["thin", "thinner"]];
      const [adj, comp] = pick(list, r);
      return q(`This one is ___ than that one.`.replace("This one", pick(["This bag", "This room", "This car", "This book"], r)), comp, [`more ${adj}`, `${adj}est`, `most ${adj}`], "المقارنة: -er أو more", `الصفة ${adj} بتتحول لـ ${comp} — الصفات القصيرة بتاخد er، والطويلة بتاخد more.`);
    },
  },
  questionWord: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const [p, c, d] = pick(QUESTION_WORDS, r);
      return q(p, c, d, "أدوات الاستفهام", "اختار أداة الاستفهام على حسب المعلومة المطلوبة: شخص، مكان، سبب، وقت، ملكية.");
    },
  },
  spellingEasy: {
    tier: "easy", sections: ["vocabulary", "writing"],
    build: (r) => {
      const [word, wrong] = pick(SPELLINGS, r);
      return q("Choose the correctly spelled word.", word.trim(), wrong, "إملاء الكلمات الشائعة", `الكتابة الصحيحة هي ${word.trim()} — الأخطاء الشائعة بتيجي من نطق الكلمة بسرعة.`);
    },
  },
  oddOne: {
    tier: "easy", sections: ["vocabulary"],
    build: (r) => {
      const groups: [string[], string][] = [
        [["apple", "banana", "carrot"], "carrot"], [["bus", "car", "train"], "car"],
        [["happy", "sad", "table"], "table"], [["run", "jump", "book"], "book"],
        [["doctor", "teacher", "window"], "window"], [["red", "blue", "stone"], "stone"],
        [["bread", "rice", "pen"], "pen"], [["winter", "summer", "morning"], "morning"],
      ];
      const [group, odd] = pick(groups, r);
      return q("Which word does NOT belong to the group?", odd, group.filter((w) => w !== odd), "تصنيف الكلمات", `التلاتة التانيين بينتموا لنفس الفئة، و ${odd} بره الفئة دي.`);
    },
  },
  adjectiveOrder: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["Choose the correct order.", "a lovely old wooden table", ["a wooden lovely old table", "an old lovely wooden table", "a wooden old lovely table"], "ترتيب الصفات: رأي → عمر → مادة", "الترتيب الطبيعي: opinion (lovely) → age (old) → material (wooden) → الاسم."],
        ["Choose the correct order.", "a small round black bag", ["a black small round bag", "a round small black bag", "a black round small bag"], "حجم → شكل → لون", "الترتيب: size (small) → shape (round) → colour (black)."],
        ["Choose the correct order.", "two beautiful red Egyptian carpets", ["two red beautiful Egyptian carpets", "Egyptian two beautiful red carpets", "two Egyptian red beautiful carpets"], "رأي → لون → أصل", "الترتيب: opinion → colour → origin، والعدد بييجي قبلهم كلهم."],
        ["Choose the correct order.", "a delicious hot Italian soup", ["an Italian hot delicious soup", "a hot Italian delicious soup", "a delicious Italian hot soup"], "رأي → حرارة → أصل", "الترتيب: opinion (delicious) → temperature (hot) → origin (Italian)."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  questionTag: {
    tier: "easy", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["She works here, ___?", "doesn't she", ["does she", "isn't she", "is she"], "Question tag: عكس الفعل المساعد", "الجملة مثبتة في المضارع البسيط مع she → tag منفي: doesn't she."],
        ["They didn't come, ___?", "did they", ["didn't they", "do they", "were they"], "الجملة منفية → tag مثبت", "نفي في الأساس → سؤال مثبت بنفس الزمن: did they."],
        ["You can swim, ___?", "can't you", ["can you", "don't you", "aren't you"], "can في الجملة → tag بـ can't", "بنكرر نفس الفعل المساعد ونعكسه: can → can't you."],
        ["It was cold yesterday, ___?", "wasn't it", ["was it", "didn't it", "isn't it"], "ماضي + was → wasn't it", "زمن الجملة ماضي (was) → tag منفي wasn't it."],
        ["Let's start, ___?", "shall we", ["will we", "don't we", "do we"], "Let's بتاخد shall we", "تركيب ثابت: Let's ... , shall we?"],
        ["Nobody called, ___?", "did they", ["didn't they", "did he", "didn't he"], "Nobody نفي ضمني + they", "Nobody بتعتبر نفي، والضمير الراجع they → did they."],
        ["I'm late, ___?", "aren't I", ["am I", "amn't I", "isn't I"], "I am → aren't I", "الشكل الصحيح للـ tag مع I am هو aren't I."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },

  /* -------- medium -------- */
  presentPerfect: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const [base, past, part] = pick(IRREGULAR, r);
      const since = 2005 + Math.floor(r() * 19);
      return q(`I have ___ in this school since ${since}.`, part, [base, past, `${base}ing`], "المضارع التام: have + p.p.", `since ${since} بتحدد نقطة بداية مستمرة للحاضر، فبنستخدم have + التصريف الثالث (${part}).`);
    },
  },
  modalBasic: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["You ___ see a doctor. You look ill.", "should", ["could", "might", "would"], "should = نصيحة", "بنقدم نصيحة مناسبة لحالة صحية → should."],
        ["Students ___ wear a uniform at this school.", "must", ["might", "could", "would"], "must = إلزام", "قاعدة مدرسية إلزامية → must."],
        ["___ you help me, please?", "Could", ["Must", "Should", "May"], "Could for polite requests", "الطلب المهذب بيستخدم Could you...?"],
        ["You ___ smoke here. It's forbidden.", "mustn't", ["needn't", "couldn't", "mightn't"], "mustn't = ممنوع", "forbidden = ممنوع تمامًا → mustn't."],
        ["You ___ bring a pen; I have two.", "needn't", ["mustn't", "shouldn't", "couldn't"], "needn't = مش لازم", "مفيش إلزام لوجود البديل → needn't."],
        ["He ___ be at home; the light is on.", "must", ["can", "should", "would"], "must للاستنتاج القوي", "الدليل واضح (النور شغال) → استنتاج قوي: must."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  relativeBasic: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["The man ___ called you is my uncle.", "who", ["which", "whose", "whom"], "who للأشخاص", "الفاعل شخص (the man) → who."],
        ["The book ___ I bought is interesting.", "which", ["who", "whose", "where"], "which للأشياء", "الكتاب شيء → which (أو that)."],
        ["The girl ___ bag was stolen cried.", "whose", ["who", "which", "whom"], "whose للملكية", "الشنطة ملك البنت → whose."],
        ["The house ___ we live is old.", "where", ["which", "who", "whose"], "where للمكان", "البيت مكان السكن → where."],
        ["This is the reason ___ I left.", "why", ["which", "who", "whose"], "why للسبب", "reason + why في الجملة الوصفية."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  gerundBasic: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["I enjoy ___ football.", "playing", ["to play", "play", "played"], "enjoy + ing", "enjoy من الأفعال اللي بعدها -ing دايمًا."],
        ["She wants ___ a doctor.", "to become", ["becoming", "become", "became"], "want + to + مصدر", "want بياخد to + مصدر."],
        ["They decided ___ early.", "to leave", ["leaving", "leave", "left"], "decide + to + مصدر", "decide من أفعال to-infinitive."],
        ["He doesn't mind ___ late.", "working", ["to work", "work", "worked"], "mind + ing", "mind بياخد -ing."],
        ["Would you mind ___ the window?", "opening", ["to open", "open", "opened"], "Would you mind + ing", "طلب مهذب: Would you mind + -ing."],
        ["They managed ___ the problem.", "to solve", ["solving", "solve", "solved"], "manage + to + مصدر", "manage بياخد to + مصدر."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  collocation: {
    tier: "medium", sections: ["vocabulary"],
    build: (r) => {
      const [verb, noun, others] = pick(COLLOCATIONS, r);
      return q(`Choose the correct verb: ___ ${noun}.`, verb, others, "Collocations: الفعل اللي بيلازم الاسم", `التعبير الطبيعي ${verb} ${noun} — العربي بيترجم \"يعمل\" لكن الإنجليزي ثابت على فعل معين.`);
    },
  },
  wordForm: {
    tier: "medium", sections: ["vocabulary"],
    build: (r) => {
      const [base, noun, adj] = pick(WORD_FAMILY, r);
      const useNoun = r() > 0.5;
      return useNoun
        ? q(`The noun form of "${base}" is ___.`, noun, [`${base}ly`, `${base}ing`, adj === noun ? `${base}ness` : adj], "عائلة الكلمة: اسم / صفة", `الاسم من ${base} = ${noun}، والصفة = ${adj}.`)
        : q(`The adjective form of "${base}" is ___.`, adj, [`${base}ly`, noun, `${base}ment`], "عائلة الكلمة: اسم / صفة", `الصفة من ${base} = ${adj}، والاسم = ${noun}.`);
    },
  },
  synonym: {
    tier: "medium", sections: ["vocabulary"],
    build: (r) => {
      const items: [string, string, string[]][] = [
        ["begin", "start", ["finish", "continue", "arrive"]], ["quick", "fast", ["slow", "late", "weak"]],
        ["smart", "clever", ["silly", "lazy", "rude"]], ["angry", "furious", ["calm", "happy", "sleepy"]],
        ["happy", "delighted", ["sad", "tired", "angry"]], ["big", "enormous", ["tiny", "narrow", "short"]],
        ["small", "tiny", ["huge", "wide", "tall"]], ["tired", "exhausted", ["fresh", "energetic", "awake"]],
        ["beautiful", "gorgeous", ["ugly", "plain", "dull"]], ["hard", "difficult", ["easy", "soft", "simple"]],
        ["choose", "select", ["refuse", "lose", "ignore"]], ["help", "assist", ["block", "delay", "blame"]],
        ["show", "display", ["hide", "remove", "cover"]], ["buy", "purchase", ["sell", "rent", "lend"]],
        ["famous", "renowned", ["unknown", "boring", "local"]],
      ];
      const [word, syn, d] = pick(items, r);
      return q(`Choose the word closest in meaning to "${word}".`, syn, d, "المرادفات", `${word} ≈ ${syn} — نفس المعنى تقريبًا بصيغة أرقى.`);
    },
  },
  prepPlace: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const [p, c, d] = pick(PREP_PLACE, r);
      return q(p, c, d, "حروف المكان", "العلاقة بين الشيئين بتحدد الحرف: in جوه، on على السطح، at نقطة محددة، between بين اتنين.");
    },
  },
  passiveBasic: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["The letter ___ yesterday.", "was sent", ["sent", "is sent", "has sent"], "المجهول: be + p.p. + الزمن", "الماضي المجهول: was/were + p.p. → was sent."],
        ["English ___ all over the world.", "is spoken", ["speaks", "was speaking", "spoken"], "حقيقة عامة في المجهول", "المضارع المجهول: is/are + p.p. → is spoken."],
        ["The results ___ tomorrow.", "will be announced", ["will announce", "announced", "are announcing"], "مستقبل مجهول", "will be + p.p. → will be announced."],
        ["This bridge ___ in 1990.", "was built", ["built", "is built", "has built"], "مجهول ماضي + تاريخ", "in 1990 → ماضي مجهول was built."],
        ["The homework ___ already.", "has been done", ["has done", "was doing", "done"], "مجهول في المضارع التام", "has/have been + p.p. → has been done."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  futureForms: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["Look at those clouds! It ___ rain.", "is going to", ["will", "is", "was going to"], "دليل واضح → be going to", "عندنا دليل مرئي (سحب) → is going to."],
        ["I think she ___ pass the exam.", "will", ["is going to", "is", "was"], "توقع شخصي → will", "I think بتدل على توقع لحظي → will."],
        ["We ___ visit my uncle next Friday. We've already bought the tickets.", "are going to", ["will be", "were", "have"], "خطة مؤكدة → going to", "تذاكر متشتراة = خطة → are going to."],
        ["Perhaps it ___ snow tomorrow.", "will", ["is going to", "is", "was"], "perhaps = توقع → will", "كلمة perhaps بتدل على توقع غير مؤكد → will."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  quantifier: {
    tier: "medium", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["How ___ money do you have?", "much", ["many", "few", "a few"], "much مع غير المعدود", "money غير معدود → much."],
        ["How ___ students are there?", "many", ["much", "little", "a little"], "many مع المعدود", "students معدود جمع → many."],
        ["I have ___ friends in Cairo.", "a few", ["a little", "much", "little"], "a few مع المعدود", "friends جمع معدود → a few (عدد قليل إيجابي)."],
        ["She has ___ time to study.", "a little", ["a few", "many", "much"], "a little مع غير المعدود", "time غير معدود → a little."],
        ["We don't have ___ sugar.", "any", ["some", "many", "a few"], "any في النفي", "في الجملة المنفية بنستخدم any مع غير المعدود."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },

  /* -------- hard -------- */
  mixedConditional: { tier: "hard", sections: ["grammar"], build: fromBanks(HARD_GRAMMAR, "mixedConditional") },
  conditionalInversion: { tier: "expert", sections: ["grammar"], build: fromBanks(HARD_GRAMMAR, "conditionalInversion") },
  subjunctive: { tier: "hard", sections: ["grammar"], build: fromBanks(HARD_GRAMMAR, "subjunctive") },
  modalDeductionPast: { tier: "hard", sections: ["grammar"], build: fromBanks(HARD_GRAMMAR, "modalDeductionPast") },
  gerundMeaning: { tier: "hard", sections: ["grammar"], build: fromBanks(HARD_GRAMMAR, "gerundMeaning") },
  participleClause: { tier: "hard", sections: ["grammar"], build: fromBanks(HARD_GRAMMAR, "participleClause") },
  registerFormal: { tier: "expert", sections: ["writing", "vocabulary"], build: fromBanks(HARD_VOCAB, "registerFormal") },
  writingParaphrase: { tier: "hard", sections: ["writing", "reading"], build: fromBanks(HARD_VOCAB, "writingParaphrase") },
  pronounReference: { tier: "hard", sections: ["reading", "writing"], build: fromBanks(HARD_VOCAB, "pronounReference") },
  errorCorrection: { tier: "hard", sections: ["grammar", "writing"], build: fromBanks(CONSOLIDATION, "errorCorrection") },
  writingOrder: { tier: "medium", sections: ["writing", "grammar"], build: fromBanks(CONSOLIDATION, "writingOrder") },
  writingPunctuation: { tier: "medium", sections: ["writing"], build: fromBanks(CONSOLIDATION, "writingPunctuation") },
  writingTransition: { tier: "hard", sections: ["writing"], build: fromBanks(CONSOLIDATION, "writingTransition") },

  idiom: {
    tier: "hard", sections: ["vocabulary"],
    build: (r) => {
      const [idiom, meaning, d] = pick(IDIOMS, r);
      return q(`What does "${idiom}" mean?`, meaning, d, "تعبير اصطلاحي — المعنى مش من الكلمات", `${idiom} معناها ${meaning} — التعبير بيتفهم كوحدة واحدة، مش كلمة بكلمة.`);
    },
  },
  phrasalAdvanced: {
    tier: "hard", sections: ["vocabulary", "grammar"],
    build: (r) => {
      const [pv, meaning, d] = pick(PHRASAL, r);
      return q(`What does "${pv}" mean?`, meaning, d, "Phrasal verbs: الفعل + الحرف = معنى جديد", `${pv} معناها ${meaning} — الحرف بيغيّر معنى الفعل تمامًا.`);
    },
  },
  advancedSynonym: {
    tier: "hard", sections: ["vocabulary", "reading"],
    build: (r) => {
      const [word, meaning, d] = pick(ADV_SYNONYMS, r);
      return q(`The word "${word}" most nearly means ___.`, meaning, d, "مفردات متقدمة", `${word} ≈ ${meaning} — كلمة أكاديمية بتظهر في الامتحانات والنصوص الصعبة.`);
    },
  },
  academicWord: {
    tier: "expert", sections: ["vocabulary", "reading"],
    build: (r) => {
      const [word, meaning, d] = pick(ACADEMIC, r);
      return q(`In academic writing, "${word}" means ___.`, meaning, d, "Academic Word List", `${word} من كلمات الكتابة الأكاديمية ومعناها ${meaning}.`);
    },
  },
  confusable: {
    tier: "hard", sections: ["vocabulary", "grammar"],
    build: (r) => {
      const [prompt, correct, d, idea, explanation] = pick(CONFUSABLE, r);
      return q(prompt, correct, d, idea, explanation);
    },
  },
  prefixNegative: {
    tier: "hard", sections: ["vocabulary"],
    build: (r) => {
      const [root, correct, d] = pick(PREFIX, r);
      return q(`Choose the correct negative form of "${root}".`, correct, d, "السوابق: in / im / il / ir / un / dis / mis", `النفي الصح لـ ${root} هو ${correct} — كل سابقة بتتجوز مع أصوات معينة بس.`);
    },
  },
  spellingTrap: {
    tier: "hard", sections: ["vocabulary", "writing"],
    build: (r) => {
      const [word, wrong] = pick(SPELLINGS, r);
      return q("Choose the correctly spelled word.", word.trim(), wrong, "مصايد الإملاء", `الصح ${word.trim()} — الأخطاء دي شائعة جدًا لأن النطق بيخدع.`);
    },
  },
  verbPattern: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const [verb, prompt, correct, d] = pick(VERB_PATTERN, r);
      return q(prompt, correct, d, `نمط الفعل: ${verb} + حرف/شكل ثابت`, `الفعل ${verb} بيلتزم بشكل واحد بعد كده، وأي تغيير بيكسر الجملة.`);
    },
  },
  prepDependent: {
    tier: "hard", sections: ["grammar", "vocabulary"],
    build: (r) => {
      const [phrase, correct, d] = pick(PREP_DEP, r);
      return q(`Choose the correct preposition: ${phrase}.`.replace("___", "___"), correct, d, "حرف جر ثابت مع الكلمة", `التعبير الثابت هو ${phrase.replace("___", correct)} — الحرف هنا مش منطق، هو اتفاق لغوي.`);
    },
  },
  futurePerfect: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["By next June, she ___ here for five years.", "will have worked", ["will work", "will be working", "has worked"], "Future perfect: will have + p.p.", "by + وقت مستقبلي + مدة → will have + p.p. (الحدث هيكتمل قبل التاريخ ده)."],
        ["Don't call at eight — I ___ dinner by then.", "will have finished", ["will finish", "am finishing", "have finished"], "by then = قبل الوقت ده", "by then بتطلب will have + p.p. لأن الحدث هيكون خلص."],
        ["By the time you arrive, the film ___.", "will have started", ["will start", "starts", "started"], "By the time + حاضر ← مستقبل تام", "الجملة الزمنية بالمضارع والنتيجة future perfect: will have started."],
        ["This time next year, they ___ in their new house.", "will be living", ["will have lived", "live", "will live"], "Future continuous: will be + ing", "this time next year = وقت محدد في المستقبل ومستمر فيه → will be living."],
        ["At 10 a.m. tomorrow, we ___ the exam.", "will be taking", ["will have taken", "take", "are taking"], "Future continuous للحظة مستمرة", "at 10 a.m. tomorrow بنتكلم عن لحظة مستمرة → will be taking."],
        ["He ___ the report by the time the manager asks for it.", "will have prepared", ["will prepare", "prepares", "will be preparing"], "إتمام قبل حدث مستقبلي", "الحدث هيكتمل قبل الطلب → will have + p.p."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  pastPerfectCont: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["She ___ for hours before the guests arrived.", "had been cooking", ["was cooking", "has been cooking", "cooked"], "Past perfect continuous: مدة قبل حدث ماضي", "مدة + before + ماضي → had been + ing، لأنها استمرت لحد الحدث الماضي."],
        ["They ___ since morning when the rain started.", "had been walking", ["walked", "were walking", "have been walking"], "استمرار قبل حدث ماضي", "since morning + when + ماضي → had been walking."],
        ["I ___ all day, so I went to bed early.", "had been working", ["worked", "was working", "have worked"], "نتيجة في الماضي بسبب استمرار", "الشغل استمر اليوم كله ثم نمت → had been working."],
        ["He ___ for the bus when it finally came.", "had been waiting", ["waited", "was waiting", "has waited"], "مدة انتظار قبل وصول", "الانتظار استمر قبل وصول الأتوبيس → had been waiting."],
        ["The ground was wet; it ___ all night.", "had been raining", ["rained", "was raining", "has rained"], "أثر مستمر قبل لحظة ماضية", "الأرض مبلولة أثر مطر استمر الليل كله → had been raining."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  quantifierAdvanced: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["___ of the two answers is correct; both are wrong.", "Neither", ["None", "Either", "Both"], "Neither of the two = ولا واحد", "مع two بنستخدم neither، والـ none بتستخدم مع أكتر من اتنين."],
        ["There is ___ hope of finishing today; we've barely started.", "little", ["a little", "few", "a few"], "little = تقريبًا مفيش (سلبي)", "المعنى سلبي (we've barely started) → little، مش a little."],
        ["Hardly ___ students passed the hard test.", "any", ["some", "much", "few of"], "hardly any = تقريبًا مفيش", "hardly بتاخد any في السياق ده."],
        ["___ of the information was useful, unfortunately.", "None", ["No one", "Neither", "Few"], "None of + غير معدود", "information غير معدود → None of the information."],
        ["She has ___ money than she claims.", "less", ["fewer", "little", "few"], "less مع غير المعدود", "money غير معدود → less، وfewer للمعدود."],
        ["We have ___ time than we thought; let's hurry.", "less", ["fewer", "few", "little"], "less + غير معدود", "time غير معدود → less."],
        ["Each of the students ___ a different answer.", "gave", ["give", "were giving", "have given"], "Each of + جمع = فاعل مفرد", "Each of the students مفرد في المعنى → gave، مش give."],
        ["Neither the teacher nor the students ___ ready.", "were", ["was", "is", "has been"], "Neither...nor: الفعل يتبع الأقرب", "الأقرب هو students (جمع) → were."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  linkingWords: {
    tier: "hard", sections: ["grammar", "writing"],
    build: (r) => {
      const items: Item[] = [
        ["___ the heavy rain, the event continued.", "Despite", ["Although", "Because", "However"], "Despite + اسم، Although + جملة", "بعدها اسم + his/the → Despite."],
        ["___ she studied hard, she found the test difficult.", "Although", ["Despite", "In spite of", "Because of"], "Although + جملة كاملة", "بعدها فاعل + فعل → Although."],
        ["He passed the exam ___ having very little time.", "despite", ["although", "even though", "whereas"], "despite + ing", "بعدها -ing → despite."],
        ["It was raining; ___, the game went on.", "however", ["therefore", "moreover", "besides"], "however = تناقض", "المطر ثم استمرار الماتش = تناقض → however."],
        ["The plan failed ___ poor planning, not bad luck.", "because of", ["although", "despite", "in spite of"], "because of + اسم سبب", "poor planning اسم سبب → because of."],
        ["She speaks slowly ___ everyone can follow.", "so that", ["so as to", "in order to", "for"], "so that + فاعل", "بعدها فاعل (everyone) → so that."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  agreement: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["The number of students ___ increasing every year.", "is", ["are", "were", "have"], "The number of = مفرد", "الفاعل هو The number (مفرد) → is، وstudents جزء من الإضافة."],
        ["A number of students ___ absent today.", "are", ["is", "was", "has"], "A number of = جمع", "A number of + جمع → الفعل جمع are."],
        ["The team ___ playing very well at the moment.", "is", ["are", "were", "have"], "جماعة كوحدة = مفرد", "لو الفريق كوحدة واحدة → is."],
        ["The team ___ arguing among themselves.", "are", ["is", "was", "has"], "جماعة كأفراد = جمع", "لما نتكلم عن الأفراد جوه الفريق → are."],
        ["Neither of the answers ___ correct.", "is", ["are", "were", "have"], "Neither of = مفرد", "Neither of + جمع بيعتبر مفرد في الأسلوب الرسمي → is."],
        ["Everybody ___ finished their work.", "has", ["have", "are", "were"], "everybody = مفرد", "الضمائر everybody/everything مفردة → has."],
        ["Ten kilometres ___ a long distance to walk.", "is", ["are", "were", "have"], "مسافة كوحدة = مفرد", "المسافة وحدة واحدة → is."],
        ["My trousers ___ too tight now.", "are", ["is", "was", "has"], "أسماء الجمع دايمًا (trousers) = جمع", "أسماء زي trousers/scissors بتيجي جمع دايمًا → are."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  passiveAdvanced: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["The documents must ___ by Friday.", "be signed", ["sign", "signed", "be signing"], "مجال + be + p.p.", "بعد modal (must) في المجهول بنستخدم be + p.p. → be signed."],
        ["New roads ___ at the moment.", "are being built", ["are building", "were building", "build"], "المجهول المستمر: be being + p.p.", "at the moment → present continuous مجهول: are being built."],
        ["The problem can ___ easily.", "be solved", ["solve", "solving", "solved"], "can be + p.p.", "بعد can بنستخدم be + p.p. → be solved."],
        ["She ___ to have left the country.", "is believed", ["believes", "is believing", "believed"], "Reporting passive: is believed to have + p.p.", "الأسلوب الصح في الأخبار: She is believed to have left."],
        ["He hates ___ told what to do.", "being", ["be", "been", "to be"], "hate + being + p.p.", "بعد hate بنستخدم -ing، وفي المجهول being + p.p."],
        ["The report is said ___ yesterday.", "to have been sent", ["to send", "to be sending", "sending"], "is said to have been + p.p.", "الحدث تم أمس قبل القول → to have been sent."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  inversionNegative: {
    tier: "expert", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["Never ___ I seen such a confusing exam.", "have", ["did", "had", "was"], "Never + present perfect مقلوب", "never + have + I + p.p. — التركيب الصح في المضارع التام."],
        ["Rarely ___ she complain about anything.", "does", ["do", "is", "did"], "Rarely + does + فاعل + مصدر", "مع she في المضارع البسيط: does she complain."],
        ["Hardly ___ he arrived when it started raining.", "had", ["has", "did", "was"], "Hardly + had + فاعل + p.p. + when", "التركيب الثابت: Hardly had he arrived when..."],
        ["Only then ___ I understand the problem.", "did", ["do", "was", "had"], "Only then + ماضي مقلوب", "الحدث في الماضي → did I understand."],
        ["Little ___ he know the truth.", "did", ["does", "had", "was"], "Little + did + فاعل + مصدر", "Little did he know = ما كانش يعرف خالص."],
        ["Under no circumstances ___ you open this door.", "should", ["you should", "should you to", "do you should"], "النفي القوي + should + فاعل", "بنقلب should you، ومبنحطش to بعد الناقصة."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  cleft: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["It was Ali ___ broke the window.", "who", ["which", "whose", "where"], "Cleft: It was + شخص + who", "التأكيد على شخص بيستخدم who."],
        ["It was in Cairo ___ we first met.", "that", ["which", "who", "where"], "Cleft للمكان: that", "بعد المكان في تركيب It was...that، الـ that هى الرابط الرسمي."],
        ["What I need ___ more time.", "is", ["are", "was", "were"], "What-clause = مفرد", "الجملة الاسمية What I need بتعتبر مفرد → is."],
        ["All I want ___ a quiet holiday.", "is", ["are", "were", "be"], "All I want = مفرد", "التركيب ده مفرد في المعنى → is."],
        ["It was not until midnight ___ he arrived.", "that", ["when", "which", "who"], "It was not until ... that", "التركيب الثابت: It was not until + وقت + that."],
        ["It is the detail ___ matters most.", "that", ["which", "who", "where"], "Cleft for things: that", "للأشياء في التركيب التأكيدي بنستخدم that."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  soSuch: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["It was ___ a difficult exam that nobody finished.", "such", ["so", "too", "enough"], "such + صفة + اسم", "قبل a difficult exam (اسم) بنستخدم such."],
        ["The exam was ___ difficult that nobody finished.", "so", ["such", "too", "enough"], "so + صفة", "قبل صفة بس (difficult) → so."],
        ["The coffee was ___ hot to drink.", "too", ["so", "such", "enough"], "too + صفة + to = لدرجة تعذّر", "too hot to drink = سخن لدرجة إن شربه مستحيل."],
        ["He isn't strong ___ to lift it.", "enough", ["too", "so", "such"], "صفة + enough + to", "الترتيب الصح: strong enough to."],
        ["She had ___ little time that she skipped lunch.", "so", ["such", "too", "enough"], "so + little + غير معدود", "so little time = وقت قليل جدًا لدرجة..."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },
  timeClause: {
    tier: "hard", sections: ["grammar"],
    build: (r) => {
      const items: Item[] = [
        ["As soon as he ___ , call me.", "arrives", ["will arrive", "arrived", "is arriving"], "بعد as soon as: مضارع بدل مستقبل", "الجملة الزمنية مابتاخدش will: as soon as he arrives."],
        ["By the time we ___ , the film had started.", "arrived", ["arrive", "had arrived", "will arrive"], "By the time + ماضي مع ماضي تام", "الفيلم بدأ قبل وصولنا → arrived + had started."],
        ["I'll wait here until you ___ back.", "come", ["will come", "came", "are coming"], "until + مضارع للمستقبل", "بعد until بنستخدم المضارع للدلالة على المستقبل."],
        ["No sooner had she left ___ it began to rain.", "than", ["when", "then", "that"], "No sooner ... than", "التركيب الثابت: No sooner ... than."],
        ["Hardly had we started ___ the power went off.", "when", ["than", "then", "that"], "Hardly ... when", "عكس No sooner: Hardly ... when."],
        ["We'll start when everyone ___ here.", "is", ["will be", "was", "being"], "when + مضارع", "بعد when المستقبلية المضارع: when everyone is here."],
      ];
      const it = pick(items, r);
      return q(it[0], it[1], it[2], it[3], it[4]);
    },
  },

  /* -------- reading / listening / writing -------- */
  readingInference: {
    tier: "medium", sections: ["reading", "mixed"],
    build: (r) => {
      const passage = pick(PASSAGES, r);
      const item = pick(passage.q, r);
      return q(`${passage.text}\n\n${item.prompt}`, item.correct, item.distractors, item.idea, item.explanation);
    },
  },
  readingVocab: {
    tier: "hard", sections: ["reading"],
    build: (r) => {
      const passage = pick(PASSAGES, r);
      const vocab = passage.q.filter((x) => /word|meaning|closest/i.test(x.prompt));
      const item = vocab.length ? pick(vocab, r) : pick(passage.q, r);
      return q(`${passage.text}\n\n${item.prompt}`, item.correct, item.distractors, item.idea, item.explanation);
    },
  },
  listeningIntent: {
    tier: "medium", sections: ["listening", "mixed"],
    build: (r) => {
      const clip = pick(LISTENING, r);
      const item = pick(clip.q, r);
      return q(`${clip.text}\n\n${item.prompt}`, item.correct, item.distractors, item.idea, item.explanation);
    },
  },
  listeningDetail: {
    tier: "hard", sections: ["listening"],
    build: (r) => {
      const clip = pick(LISTENING, r);
      const detail = clip.q.filter((x) => /time|what does|why/i.test(x.prompt));
      const item = detail.length ? pick(detail, r) : pick(clip.q, r);
      return q(`${clip.text}\n\n${item.prompt}`, item.correct, item.distractors, item.idea, item.explanation);
    },
  },
  mixedChallenge: {
    tier: "expert", sections: ["mixed"],
    build: (r) => {
      const pools = [HARD_GRAMMAR.mixedConditional, HARD_GRAMMAR.conditionalInversion, HARD_GRAMMAR.modalDeductionPast, HARD_VOCAB.registerFormal, HARD_VOCAB.writingParaphrase, IDIOMS, CAREFUL];
      const bank = pick(pools, r);
      if (bank === IDIOMS) {
        const [idiom, meaning, d] = pick(IDIOMS, r);
        return q(`What does "${idiom}" mean?`, meaning, d, "تعبير اصطلاحي", `${idiom} = ${meaning} — معناها مش من الكلمات الحرفية.`);
      }
      const item = pick(bank, r);
      return q(item[0], item[1], item[2] || [], item[3], item[4]);
    },
  },
};

const CAREFUL: Item[] = [
  ["Which sentence is grammatically correct?", "Hardly had she entered when the phone rang.", ["Hardly she had entered when the phone rang.", "Hardly had she entered than the phone rang.", "Hardly did she had entered when the phone rang."], "Hardly + had + فاعل + p.p. + when", "التركيب: Hardly had + فاعل + p.p. + when، ومفيش did مع had."],
  ["Which sentence is grammatically correct?", "No sooner had they left than it started raining.", ["No sooner they had left when it started raining.", "No sooner had they left when it started raining.", "No sooner did they left than it started raining."], "No sooner ... than", "الرابط الصح than، والفعل المساعد had قبل الفاعل."],
  ["Which sentence is grammatically correct?", "It was only after the meeting that we understood.", ["It was only after the meeting when we understood.", "Only after the meeting it was that we understood.", "It was only after the meeting which we understood."], "Cleft: It was ... that", "التركيب التأكيدي بياخد that مش when/which."],
  ["Which sentence is grammatically correct?", "Had I known, I would have acted differently.", ["If I had known, I would acted differently.", "Had I known, I would acted differently.", "If I knew, I would have acted differently."], "الشرط الثالث: had + p.p. / would have + p.p.", "الاتنين لازم يكونوا متسقين: had known + would have acted."],
  ["Which sentence is grammatically correct?", "She is believed to have won the prize.", ["She is believed to win the prize.", "She believes to have won the prize.", "She is believing to have won the prize."], "is believed to have + p.p.", "الحدث قبل الاعتقاد → to have won."],
  ["Which sentence is grammatically correct?", "The proposal, which was submitted late, needs revision.", ["The proposal, that was submitted late, needs revision.", "The proposal which, was submitted late needs revision.", "The proposal, submitted late, it needs revision."], "non-defining relative clause بـ which بين فاصلتين", "بعد الفاصلة ممنوع that، والفاصلة التانية ضرورية قبل needs."],
];

const TIER_POOL: Record<string, string[]> = {
  beginner: ["easy"],
  easy: ["easy", "medium"],
  medium: ["medium", "hard"],
  hard: ["hard"],
  expert: ["hard", "expert"],
};

function poolFor(subject: string, band: string) {
  const tiers = TIER_POOL[band] || ["medium", "hard"];
  const bySubject = Object.entries(ENGINES)
    .filter(([, engine]) => subject === "mixed" || engine.sections.includes(subject));
  const list = bySubject
    .filter(([, engine]) => tiers.includes(engine.tier))
    .map(([name]) => name)
    .sort();
  // قسم زي القراءة/الاستماع مفيش فيه مستويات «تسخين» — بنستخدم أقرب مجموعة متاحة
  return list.length ? list : bySubject.map(([name]) => name).sort();
}

export function buildLevelQuestions(subject: string, order: number) {
  const safeSubject = SUBJECT_KEYS.includes(subject) ? subject : "grammar";
  const band = bandFor(order);
  const pool = poolFor(safeSubject, band);
  const list: any[] = [];
  const seen = new Set<string>();
  for (let slot = 0; slot < QUESTIONS_PER_LEVEL; slot += 1) {
    const seed = hash(`${safeSubject}:${order}:${slot}`);
    let built: any = null;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const r = rng(seed + attempt * 7919);
      const name = pool[(Math.floor(r() * pool.length) + attempt) % pool.length];
      const engine = ENGINES[name];
      if (!engine) continue;
      const item = finalize(engine.build(r), r);
      if (!seen.has(item.prompt)) {
        built = item;
        break;
      }
      built = built || item;
    }
    if (!built) continue;
    seen.add(built.prompt);
    list.push({ ...built, subject: safeSubject, level: band, points: 1, order: slot + 1, status: "active", tier: band });
  }
  return list;
}
/** One vocabulary for English, Hindi and Hindi typed in Roman letters. */
const FORMS: Record<string, string> = {
  // products
  noni: "नोनी", kokum: "कोकम kokam", juice: "जूस रस ras jus", karela: "करेला karele", jamun: "जामुन", amla: "आंवला आँवला आवला aamla awla", honey: "शहद हनी shahad shehad", aloevera: "एलोवेरा अलोवेरा alovera aloe",
  wheatgrass: "व्हीटग्रास वीटग्रास", soap: "साबुन sabun", shampoo: "शैम्पू शैंपू शैपू shampu", oil: "तेल tel ऑयल आयल", hair: "बाल बालों baal balo baalon हेयर", onion: "प्याज pyaz pyaaz pyaj", toothpaste: "टूथपेस्ट manjan मंजन",
  facewash: "फेसवॉश फेसवाश", face: "चेहरा चेहरे फेस chehra", cream: "क्रीम", powder: "पाउडर पावडर", protein: "प्रोटीन", haldi: "हल्दी turmeric", dhaniya: "धनिया coriander dhania", mirchi: "मिर्च मिर्ची chilli chili mirch",
  jeera: "जीरा cumin zeera", masala: "मसाला मसाले", garam: "गरम", smartea: "चाय chai tea", calcium: "कैल्शियम", neem: "नीम", giloy: "गिलोय", garlic: "लहसुन lahsun", tulsi: "तुलसी", ashwagandha: "अश्वगंधा ashwgandha", moringa: "मोरिंगा सहजन",
  spirulina: "स्पिरुलिना स्पाइरुलिना", omega: "ओमेगा", vitamin: "विटामिन", multivitamin: "मल्टीविटामिन", green: "ग्रीन", coffee: "कॉफी कॉफ़ी", detergent: "डिटर्जेंट", dishwash: "बर्तन bartan डिशवॉश", agroveera: "एग्रोवीरा", agrolizer: "एग्रोलाइजर agrolizer82", booster: "बूस्टर", agro: "एग्रो",
  kavach: "कवच", bag: "बैग", watch: "घड़ी ghadi watches", book: "किताब किताबें kitab books", toner: "टोनर", cleanser: "क्लींजर", moisturizer: "मॉइस्चराइजर moisturiser", lotion: "लोशन", scrub: "स्क्रब", premium: "प्रीमियम", gold: "गोल्ड", plus: "प्लस", ortho: "ऑर्थो",
  chocolate: "चॉकलेट", vanilla: "वनीला वैनिला", tablet: "टैबलेट गोली goli tab tablets", capsule: "कैप्सूल capsules", syrup: "सिरप", iron: "आयरन", shatavari: "शतावरी", fungicide: "फंगीसाइड", granule: "ग्रेन्यूल्स दाने granules", nourish: "नरिश नौरिश", nurture: "नर्चर",
  // questions
  price: "कीमत कीमतें दाम मूल्य रेट एमआरपी kimat keemat kimmat qeemat daam rate cost mrp prices", howmuch: "कितने कितना कितनी kitna kitne kitni", list: "लिस्ट सूची", branch: "शाखा शाखाएं शाखाएँ ब्रांच shakha branches office offices ऑफिस कार्यालय karyalay outlet", nearest: "नजदीकी नजदीक पास nazdiki najdiki near nearby paas closest",
  offer: "ऑफर ऑफ़र offers scheme स्कीम combo कॉम्बो combos deal deals discount", training: "ट्रेनिंग प्रशिक्षण prashikshan trainings", schedule: "शेड्यूल कार्यक्रम calendar timetable", compare: "तुलना tulna vs versus difference अंतर antar फर्क fark farak comparison compared", ingredient: "सामग्री samagri ingredients contains contain composition घटक तत्व",
  use: "इस्तेमाल उपयोग प्रयोग istemal istamal upyog usage directions dosage using lagana", join: "जुड़ जुड़ना जुड़ें जुड़े जुड़ने जुड़ूं jude judna judne judu joining जॉइन ज्वाइन", register: "रजिस्टर रजिस्ट्रेशन पंजीकरण registration panjikaran signup", login: "लॉगिन लॉगइन log-in signin", complaint: "शिकायत shikayat grievance complain complaints",
  support: "सहायता sahayata मदद madad help helpline हेल्पलाइन care केयर", number: "नंबर नम्बर no phone फोन फ़ोन", customer: "ग्राहक grahak कस्टमर", product: "प्रोडक्ट उत्पाद products item items प्रॉडक्ट", category: "श्रेणी श्रेणियाँ categories category", smartvalue: "स्मार्टवैल्यू svl svpsl", do: "करती karti kaam काम work", company: "कंपनी kampani", document: "दस्तावेज दस्तावेज़ documents", catalogue: "कैटलॉग catalog brochure", download: "डाउनलोड",
  address: "पता pata", refund: "रिफंड refunds", return: "वापस wapas returns", fee: "शुल्क फीस fees charge charges", free: "मुफ्त निःशुल्क muft", income: "आय कमाई kamai aay earning earnings earn kamana kama कमा", job: "नौकरी naukri", video: "वीडियो videos", award: "पुरस्कार अवार्ड awards", reward: "रिवॉर्ड rewards", brand: "ब्रांड brands", certificate: "प्रमाणपत्र सर्टिफिकेट", timing: "समय टाइमिंग timings hours time",
  agriculture: "कृषि खेती krishi kheti farming farm agricultural किसान kisan crop crops फसल fasal", health: "स्वास्थ्य हेल्थ wellness वेलनेस swasthya", beauty: "ब्यूटी सौंदर्य", personal: "पर्सनल", home: "होम घर", lifestyle: "लाइफस्टाइल", food: "फूड खाना beverages", educational: "शैक्षिक education", skin: "त्वचा twacha स्किन", review: "रिव्यू reviews rating ratings", buy: "खरीद खरीदें खरीदना खरीदूं kharide kharidna kharidu purchase order", officer: "अधिकारी adhikari",
};
const PHRASES: [RegExp, string][] = [
  [/smart\s+value\b|स्मार्ट\s*वैल्यू/g, " smartvalue "], [/aloe\s*vera|एलो\s*वेरा/g, " aloevera "], [/wheat\s+grass|व्हीट\s*ग्रास/g, " wheatgrass "], [/tooth\s+paste/g, " toothpaste "], [/face\s+wash|फेस\s*वॉश/g, " facewash "],
  [/multi\s*[- ]?vitamins?/g, " multivitamin "], [/multi\s*[- ]?fib(?:er|re)/g, " multifiber "], [/log\s+in|लॉग\s*इन/g, " login "], [/sign\s+up/g, " register "], [/made (?:of|from|with)|what(?: i|')?s in\b/g, " ingredient "], [/agrolizer\s*-?82/g, " agrolizer "], [/facepack|face\s+pack/g, " facepack "], [/face\s*book/g, " facebook "], [/smart\s*id\b|स्मार्ट\s*(?:id|आईडी)/g, " smartid "], [/smart\s+tea\b/g, " smartea "],
  [/tooth\s*paste|toothpaste/g, " toothpaste "], [/जड़ी.?बूटी/g, " herb "],
];
/** Lower case, Latin digits, no nukta, so that typed variants meet. */
export const fold = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).normalize("NFD").replace(/[\u093c\u200b-\u200d\ufeff]/g, "").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/[’']/g, "");
const MAP = new Map<string, string>();
for (const [to, from] of Object.entries(FORMS)) for (const f of fold(from).split(/\s+/)) if (f) MAP.set(f, to);
const STOP = new Set(fold(`a an the is are was be am does did can could will would should i me my we you your it its this that these those of in on at to for from by with and or if as about tell show give get want need know please what which who where when why how much many any some there have has also just hi more
  hai hain ho hu hoon ka ki ke ko se me mein main mai par pe kya kaise kaisa kaun kon kab kahan kaha kyu kyun aur ya bhi to toh ye yeh wo woh iska iski iske uska mujhe mera meri hum aap apna batao bataiye bataye btao dikhao dikhaiye chahiye karna kare karen karo karu milega milegi milta milte hota hoti ek sab sabhi liye wala wali wale abhi hua hui raha rahi rahe chal kar sakta sakte sakti jankari
  है हैं हो हूं हूँ का की के को से में मैं पर क्या कैसे कैसा कौन कब कहां कहाँ क्यों और या भी तो ये यह वो वह इसका इसकी इसके उसका मुझे मेरा मेरी हम आप अपना बताओ बताइए बताएं बताएँ दिखाओ दिखाइए चाहिए करना करें करूं करूँ करो मिलेगा मिलेगी मिलता मिलते होता होती एक सब सभी लिए वाला वाली वाले अभी हुआ रहा रही रहे चल कर सकता सकते सकती जानकारी सा सी`).split(/\s+/));
const stem = (t: string) => (t.length > 4 && /[a-z]s$/.test(t) && !t.endsWith("ss") ? t.slice(0, -1) : t);
export function words(text: string, keepStops = false) {
  // "1000ml" and "1000 ml" are the same words.
  let s = fold(text).replace(/(\d)(ml|gms?|grms?|kgs?|g|l)\b/g, "$1 $2");
  for (const [re, to] of PHRASES) s = s.replace(re, to);
  return (s.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).filter((t) => keepStops || !STOP.has(t)).map((t) => MAP.get(t) ?? stem(t)).map((t) => MAP.get(t) ?? t);
}
export const isDevanagari = (s: string) => /[\u0900-\u097f]/.test(s);
const ROMAN = /\b(hai|hain|kya|kaise|kaha|kahan|kitna|kitne|kitni|kaun|kab|batao|bataiye|chahiye|mujhe|karna|karu|kare|milega|mein|kimat|keemat|daam|iska|uska|wala|wali|aur|nahi|liye|namaste|dikhao|kharid\w*|jude|judna|konsa|kaunsa)\b/i;
/** The language a question is written in. Roman Hindi counts as Hindi. */
export const languageOf = (s: string) => (isDevanagari(s) || ROMAN.test(s) ? "hi" : "en") as "en" | "hi";
export const matches = (raw: string, re: RegExp) => re.test(fold(raw));

/** Edit distance of one, for a slip of the finger in a longer word. */
export function near(a: string, b: string) {
  if (a === b) return true;
  // "money" is not "honey": a slip rarely lands on the first letter.
  if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5) return false;
  let i = 0, j = 0, slips = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++slips > 1) return false;
    if (a.length > b.length) i++; else if (a.length < b.length) j++; else if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } else { i++; j++; }
  }
  return slips + (a.length - i) + (b.length - j) <= 1;
}

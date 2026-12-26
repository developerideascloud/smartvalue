import { fold } from "./text.ts";
/** Office cities and states as people type them, in both scripts. */
const CITIES: Record<string, string> = {
  Karimganj: "करीमगंज", Guwahati: "गुवाहाटी gauhati", Patna: "पटना", Katihar: "कटिहार", Raipur: "रायपुर", Delhi: "दिल्ली dilli delhi newdelhi lajpat लाजपत", Ahmedabad: "अहमदाबाद amdavad ahemdabad", Ranchi: "रांची राँची", Hubli: "हुबली hubballi", Indore: "इंदौर indor", Jabalpur: "जबलपुर", Bhopal: "भोपाल",
  Tura: "तुरा", Dimapur: "दीमापुर", Nagpur: "नागपुर", Bhubaneswar: "भुवनेश्वर bhubneshwar bhubaneshwar", Sambalpur: "संबलपुर", Jaipur: "जयपुर", Agartala: "अगरतला", Varanasi: "वाराणसी banaras बनारस benares kashi काशी", Lucknow: "लखनऊ lakhnau", Meerut: "मेरठ merath", Prayagraj: "प्रयागराज allahabad इलाहाबाद",
  Berhampore: "बहरामपुर baharampur", Burdwan: "बर्दवान bardhaman बर्धमान", Kolkata: "कोलकाता कलकत्ता calcutta", Midnapore: "मिदनापुर medinipur", Siliguri: "सिलीगुड़ी",
};
const STATES: Record<string, string> = {
  Assam: "असम", Bihar: "बिहार", Chhattisgarh: "छत्तीसगढ़ chattisgarh", Gujarat: "गुजरात", Jharkhand: "झारखंड झारखण्ड", Karnataka: "कर्नाटक", "Madhya Pradesh": "मध्यप्रदेश mp", Meghalaya: "मेघालय", Nagaland: "नागालैंड", Maharashtra: "महाराष्ट्र", Odisha: "ओडिशा orissa उड़ीसा", Rajasthan: "राजस्थान", Tripura: "त्रिपुरा", "Uttar Pradesh": "उत्तरप्रदेश up यूपी", "West Bengal": "पश्चिमबंगाल bengal बंगाल wb",
};
/** Places with no office of their own, and the state to look in. */
const ELSEWHERE: Record<string, string> = {
  "mumbai मुंबई bombay pune पुणे nashik नासिक thane ठाणे aurangabad": "Maharashtra", "bengaluru bangalore बेंगलुरु बैंगलोर mysore mysuru मैसूर mangalore": "Karnataka", "kanpur कानपुर noida नोएडा ghaziabad गाजियाबाद agra आगरा gorakhpur गोरखपुर bareilly बरेली aligarh jhansi झांसी ayodhya अयोध्या": "Uttar Pradesh",
  "surat सूरत vadodara वडोदरा baroda rajkot राजकोट": "Gujarat", "jodhpur जोधपुर udaipur उदयपुर kota कोटा ajmer अजमेर bikaner": "Rajasthan", "gwalior ग्वालियर ujjain उज्जैन": "Madhya Pradesh", "gaya गया muzaffarpur मुजफ्फरपुर bhagalpur भागलपुर darbhanga": "Bihar", "dhanbad धनबाद jamshedpur जमशेदपुर bokaro बोकारो": "Jharkhand",
  "howrah हावड़ा asansol आसनसोल durgapur दुर्गापुर malda": "West Bengal", "cuttack कटक rourkela राउरकेला puri पुरी": "Odisha", "bhilai भिलाई bilaspur बिलासपुर durg": "Chhattisgarh", "silchar dibrugarh jorhat": "Assam", "shillong शिलांग": "Meghalaya", "kohima कोहिमा": "Nagaland",
  "chennai चेन्नई coimbatore madurai tamilnadu": "Tamil Nadu", "hyderabad हैदराबाद telangana warangal": "Telangana", "chandigarh चंडीगढ़": "Chandigarh", "ludhiana लुधियाना amritsar अमृतसर jalandhar punjab पंजाब": "Punjab", "gurgaon gurugram गुरुग्राम गुड़गांव faridabad फरीदाबाद haryana हरियाणा": "Haryana", "dehradun देहरादून haridwar uttarakhand उत्तराखंड": "Uttarakhand", "kochi kerala केरल trivandrum": "Kerala", "goa गोवा": "Goa", "visakhapatnam vijayawada andhra": "Andhra Pradesh", "shimla शिमला himachal हिमाचल": "Himachal Pradesh", "srinagar jammu जम्मू kashmir कश्मीर": "Jammu and Kashmir", "imphal manipur": "Manipur",
};
const table = (src: Record<string, string>) => { const m = new Map<string, string>(); for (const [k, v] of Object.entries(src)) for (const f of [fold(k).replace(/\s/g, ""), ...fold(v).split(/\s+/)]) m.set(f, k); return m; };
const C = table(CITIES), S = table(STATES);
const E = new Map(Object.entries(ELSEWHERE).flatMap(([names, state]) => { const l = names.split(/\s+/); return l.map((n, i) => [fold(n), { state, hi: [l[i], l[i + 1]].find((x) => x && /[\u0900-\u097f]/.test(x)), en: /[a-z]/.test(n) ? n : l[i - 1] }] as const); }));
export type Place = { city?: string; state?: string; elsewhere?: string; elsewhereHi?: string; pin?: string };
export function placeIn(text: string): Place | null {
  const s = fold(text).replace(/madhya pradesh|मध्य प्रदेश/g, "madhyapradesh").replace(/uttar pradesh|उत्तर प्रदेश/g, "uttarpradesh").replace(/west bengal|पश्चिम बंगाल/g, "westbengal").replace(/tamil nadu/g, "tamilnadu").replace(/new delhi|नई दिल्ली/g, "delhi").replace(/himachal pradesh/g, "himachal").replace(/andhra pradesh/g, "andhra");
  const pin = s.match(/(?<!\d)([1-9]\d{2})\s?(\d{3})(?!\d)/);
  if (pin) return { pin: pin[1] + pin[2] };
  const t = s.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  for (const w of t) if (C.has(w)) return { city: C.get(w) };
  for (const w of t) if (E.has(w)) { const e = E.get(w)!; return { elsewhere: e.en, elsewhereHi: e.hi, state: e.state }; }
  // "up" is also an English word: "sign up", "up to".
  for (const w of t) if (S.has(w) && !((w === "up" || w === "mp") && t.length > 3 && !/branch|office|shakha/.test(s))) return { state: S.get(w) };
  return null;
}
export const CITY_HI = Object.fromEntries(Object.entries(CITIES).map(([k, v]) => [k, v.split(" ")[0]]));
export const STATE_HI = Object.fromEntries(Object.entries(STATES).map(([k, v]) => [k, v.split(" ")[0].replace("मध्यप्रदेश", "मध्य प्रदेश").replace("उत्तरप्रदेश", "उत्तर प्रदेश").replace("पश्चिमबंगाल", "पश्चिम बंगाल")]));

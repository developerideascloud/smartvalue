import type { Quick } from "@/lib/assistant/engine";
import type { Lang } from "@/lib/assistant/types";

export const ACTIONS: { id: Quick; en: string; hi: string }[] = [
  { id: "products", en: "Explore Products", hi: "प्रोडक्ट देखें" }, { id: "price", en: "Product Prices", hi: "प्रोडक्ट की कीमत" }, { id: "offers", en: "Latest Offers", hi: "नए ऑफर" }, { id: "join", en: "Join SmartValue", hi: "स्मार्टवैल्यू से जुड़ें" },
  { id: "branch", en: "Find a Branch", hi: "नजदीकी शाखा खोजें" }, { id: "training", en: "Training Schedule", hi: "ट्रेनिंग शेड्यूल" }, { id: "support", en: "Customer Support", hi: "ग्राहक सहायता" }, { id: "faq", en: "Frequently Asked Questions", hi: "सामान्य प्रश्न" },
];
const en = {
  name: "SmartValue Saathi AI", welcome: "Hello! I'm SmartValue Saathi.\nHow can I help you today?", online: "Online", offline: "Not available", connecting: "Connecting", language: "Reply language",
  restart: "Clear chat and start again", small: "Minimise", close: "Close", input: "Type your question", send: "Send", stop: "Stop", mic: "Speak your question", listening: "Listening. Tap to stop", micFail: "The microphone is not available. Please type your question.",
  thinking: "Looking this up", latest: "Latest message", copy: "Copy", copied: "Copied", retry: "Try again", you: "You asked", log: "Conversation", quick: "Common topics", more: "Suggested questions",
  note: "Answers use smartvalue.biz only. Confirm prices before you buy.", source: "Official source", checked: "checked", directions: "Get directions", ask: "Ask for", list: "price list", stopped: "Stopped.", noPhoto: "No photo", compare: "Product details",
  fail: "I could not reach the assistant. Please try again, or call 1800-296-1133.", busy: "Too many questions in a minute. Please wait a little and try again.", long: "Please keep the question under 500 characters.",
};
export type Copy = typeof en;
export const COPY: Record<Lang, Copy> = {
  en,
  hi: {
    name: "SmartValue Saathi AI", welcome: "नमस्ते! मैं आपका स्मार्टवैल्यू साथी हूँ।\nआज मैं आपकी क्या सहायता कर सकता हूँ?", online: "ऑनलाइन", offline: "उपलब्ध नहीं", connecting: "जुड़ रहा है", language: "उत्तर की भाषा",
    restart: "चैट मिटाकर नई बातचीत शुरू करें", small: "छोटा करें", close: "बंद करें", input: "अपना प्रश्न लिखें", send: "भेजें", stop: "रोकें", mic: "बोलकर पूछें", listening: "सुन रहा हूँ। रोकने के लिए दबाएँ", micFail: "माइक्रोफ़ोन उपलब्ध नहीं है। कृपया प्रश्न लिखें।",
    thinking: "जानकारी खोज रहा हूँ", latest: "नया संदेश", copy: "कॉपी करें", copied: "कॉपी हो गया", retry: "फिर कोशिश करें", you: "आपने पूछा", log: "बातचीत", quick: "सामान्य विषय", more: "सुझाए गए प्रश्न",
    note: "उत्तर केवल smartvalue.biz से हैं। खरीदने से पहले कीमत की पुष्टि करें।", source: "आधिकारिक स्रोत", checked: "जाँचा गया", directions: "रास्ता देखें", ask: "संपर्क व्यक्ति", list: "प्राइस लिस्ट", stopped: "रोक दिया गया।", noPhoto: "फोटो नहीं है", compare: "प्रोडक्ट की जानकारी",
    fail: "सहायक से संपर्क नहीं हो पाया। कृपया फिर कोशिश करें या 1800-296-1133 पर कॉल करें।", busy: "एक मिनट में बहुत प्रश्न हो गए। कृपया थोड़ा रुककर फिर कोशिश करें।", long: "कृपया प्रश्न 500 अक्षरों से कम रखें।",
  },
};

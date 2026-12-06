// ---------- Arabic / English ----------
// English lives in index.html. Arabic lives here, keyed by data-i18n.
// "Bio-Tarjuman" and "Isharah" stay in English in both languages.
const AR = {
  pageTitle: "Bio-Tarjuman | ترجمان",
  madeBy: "من صنع",
  me: "يزيد",
  whatTitle: "وش هو؟",
  whatBody: "نظام يترجم لغة الإشارة السعودية، يشتغل على الجهاز نفسه بدون إنترنت، ومبني على خوارزميات بيولوجية.",
  howTitle: "كيف يشتغل؟",
  howBody: "نظام بالاتجاهين: يترجم لغة الإشارة ويفهمها ويتكلمها. يفكّر بدماغ يشبه دماغ الإنسان، ويستخدم خوارزميات تحاكي العمليات الحيوية وطريقة عمل الكائنات الحية؛ يعني يشتغل بالضبط مثل الطبيعة، بس داخل نظامه الخاص.",
  whyTitle: "ليش؟",
  whyBody: "عند ملايين الصم، كل محادثة تعتمد على إن أحد يفهم أيديهم. Bio-Tarjuman يعطي لغة الإشارة صوتها الخاص: يشوف، ويفهم، ويتكلم، عشان الأصم ينسمع في أي مكان ومن أي أحد، بدون ما ينتظر مترجم.",
  livingTitle: "دماغ من أجزاء حيّة",
  livingBody: "Bio-Tarjuman ما يشتغل بشبكة وحدة ضخمة. مثل دماغ الإنسان، هو مقسوم لمناطق، وكل منطقة شبكة عصبية سائلة بحد ذاتها: خلايا عصبية اتصالاتها تتدفق وتتشكّل من جديد لحظة بلحظة، تماماً مثل النسيج الحي.",
  octoTitle: "أذرع مثل الأخطبوط",
  octoBody: "الأخطبوط يفكّر بأذرعه: أغلب خلاياه العصبية برّا دماغه. وBio-Tarjuman أخذ نفس الفكرة: أذرع مستوحاة من الأخطبوط تنقل الإشارات بين مناطق الدماغ، فكل جزء يشارك اللي يشوفه، والنظام كله يفكّر كأنه واحد.",
  dopaTitle: "يتحرّك بالدوبامين",
  dopaBody: "في أدمغتنا، الدوبامين هو الشرارة اللي تقول: \"صح، سوّها مرة ثانية\". وBio-Tarjuman عنده إشارة دوبامين خاصة فيه: كل ما قرأ إشارة صح ياخذ مكافأة، والمسارات اللي وصّلته للجواب تصير أقوى.",
  sleepTitle: "يتعلّم وهو نايم",
  sleepBody: "دماغك يعيد شريط يومك وأنت نايم ويحوّله لذاكرة تدوم. وBio-Tarjuman يسوي نفس الشيء: في مرحلة نومه يراجع اللي شافه، ويقوّي المهم، ويصحى أذكى من قبل.",
  handsTitle: "متدرّب على أيادٍ حقيقية",
  handsBody: "عيونه تعلّمت من Isharah، بيانات لأشخاص سعوديين حقيقيين يتكلمون بالإشارة، فيفهم الإشارات مثل ما تسويها الأيادي الحقيقية، مو مثل ما يرسمها كتاب.",
  diffTitle: "وش اللي يميّزه؟",
  c1t: "بدون إنترنت",
  c1p: "كل شيء يشتغل على الجهاز نفسه.",
  c2t: "لغة الإشارة السعودية",
  c2p: "كلمات حقيقية، مو بس حروف.",
  c3t: "بالاتجاهين",
  c3p: "من الإشارة للكلام، والعكس.",
  c4t: "مبني من البيولوجيا",
  c4p: "دماغ مأخوذ من الطبيعة، مو بس كود.",
  nextTitle: "وش الجاي؟",
  nextBody: "اليوم، Bio-Tarjuman عايش على لابتوب وكاميرا. وبكرة ياخذ جسم: روبوت صغير يشيله الأصم معه في كل مكان، مترجم دايم صاحي، دايم يشوف، دايم يتعلّم.",
  contactTitle: "وين تلقاني؟",
};

const AR_LABELS = {
  menuOpen: "فتح القائمة",
  menuClose: "إغلاق القائمة",
  langToggle: "اللغة",
  menuContact: "تواصل",
  toTop: "للأعلى",
};

const english = {};
const englishLabels = {};

function setLanguage(lang) {
  const ar = lang === "ar";
  document.documentElement.lang = ar ? "ar" : "en";
  document.documentElement.dir = ar ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (!(key in english)) english[key] = el.innerHTML;
    el.innerHTML = ar ? AR[key] : english[key];
  });

  if (!("pageTitle" in english)) english.pageTitle = document.title;
  document.title = ar ? AR.pageTitle : english.pageTitle;

  Object.keys(AR_LABELS).forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!(id in englishLabels)) englishLabels[id] = el.getAttribute("aria-label");
    el.setAttribute("aria-label", ar ? AR_LABELS[id] : englishLabels[id]);
  });

  if (typeof fitTitles === "function") fitTitles();
}

// First visit: follow the device language. After that: remember the visitor's choice.
function startLanguage() {
  let saved = null;
  try { saved = localStorage.getItem("bt-lang"); } catch (e) {}
  if (saved === "ar" || saved === "en") return saved;
  const device = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
  return device.toLowerCase().startsWith("ar") ? "ar" : "en";
}

let currentLang = startLanguage();
setLanguage(currentLang);

document.getElementById("langToggle").addEventListener("click", () => {
  currentLang = currentLang === "ar" ? "en" : "ar";
  setLanguage(currentLang);
  try { localStorage.setItem("bt-lang", currentLang); } catch (e) {}
});

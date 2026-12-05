/**
 * Password strength, without any library. Used live by the sign-up / change-password forms
 * and by the server (passwordRule), so both judge a password the same way.
 *
 * Score: 0 Too weak · 1 Weak · 2 Fair · 3 Strong · 4 Very strong.
 * Only score 0 is refused; the meter nudges people towards 3 or 4.
 */

export type StrengthScore = 0 | 1 | 2 | 3 | 4;

export const STRENGTH_LABEL: Record<StrengthScore, string> = {
  0: "Too weak",
  1: "Weak",
  2: "Fair",
  3: "Strong",
  4: "Very strong",
};

export interface StrengthCheck {
  id: "length" | "case" | "number" | "symbol" | "guessable";
  label: string;
  ok: boolean;
}

export interface StrengthResult {
  score: StrengthScore;
  label: string;
  checks: StrengthCheck[];
  /** One short tip for making it better (null when it is already very strong). */
  tip: string | null;
}

/** Very common passwords and words people use here. Compared after removing digits and symbols. */
const COMMON = new Set([
  "password",
  "passw",
  "pass",
  "qwerty",
  "qwertyuiop",
  "asdf",
  "asdfgh",
  "asdfghjkl",
  "zxcvbn",
  "abc",
  "abcd",
  "abcdef",
  "abcdefgh",
  "letmein",
  "welcome",
  "admin",
  "administrator",
  "login",
  "user",
  "guest",
  "root",
  "iloveyou",
  "monkey",
  "dragon",
  "master",
  "sunshine",
  "princess",
  "football",
  "baseball",
  "cricket",
  "shadow",
  "superman",
  "batman",
  "hello",
  "freedom",
  "whatever",
  "trustno",
  "starwars",
  "secret",
  "computer",
  "internet",
  "student",
  "students",
  "teacher",
  "school",
  "college",
  "university",
  "study",
  "studystack",
  "csstudystack",
  "cse",
  "sust",
  "sylhet",
  "bangladesh",
  "dhaka",
  "test",
  "testing",
  "changeme",
  "default",
  "summer",
  "winter",
  "spring",
  "autumn",
  "love",
  "lovely",
  "flower",
  "google",
]);

const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm", "01234567890"];

/** True when the text contains 4+ characters in a row from a keyboard or alphabet run (either way). */
function hasSequence(lower: string) {
  for (const seq of SEQUENCES) {
    const rev = [...seq].reverse().join("");
    for (let i = 0; i + 4 <= seq.length; i++) {
      if (lower.includes(seq.slice(i, i + 4)) || lower.includes(rev.slice(i, i + 4))) return true;
    }
  }
  return false;
}

/**
 * Rates a password. `personal` is text the password should not contain, such as the
 * person's name or email (only parts of 3+ letters are checked).
 */
export function checkPasswordStrength(password: string, personal: string[] = []): StrengthResult {
  const lower = password.toLowerCase();
  const letters = lower.replace(/[^a-z]/g, "");
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const classes = [hasLower, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;

  const personalParts = personal
    .flatMap((p) => p.toLowerCase().split(/[^a-z0-9]+/))
    .filter((part) => part.length >= 3);
  const usesPersonal = personalParts.some((part) => lower.includes(part));
  const isCommon =
    COMMON.has(letters) || COMMON.has(lower) || /^(.)\1+$/.test(password) || /^\d+$/.test(password);
  const guessable = isCommon || usesPersonal;

  let score = 0;
  if (password.length >= 8) score = 1;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (classes >= 3) score++;
  if (classes === 4) score++; // 8 characters with all four kinds can reach "Strong"
  if (/(.)\1\1/.test(password)) score--; // "aaa", "111"
  if (hasSequence(lower)) score--; // "abcd", "1234", "qwer"
  if (password.length < 8 || guessable) score = 0;
  const clamped = Math.max(0, Math.min(4, score)) as StrengthScore;

  const checks: StrengthCheck[] = [
    { id: "length", label: "At least 8 characters", ok: password.length >= 8 },
    { id: "case", label: "Upper and lower case letters", ok: hasLower && hasUpper },
    { id: "number", label: "A number", ok: hasNumber },
    { id: "symbol", label: "A symbol or space, like ! # - _", ok: hasSymbol },
    {
      id: "guessable",
      label: "Not a common password, your name or your email",
      ok: password.length > 0 && !guessable,
    },
  ];

  let tip: string | null = null;
  if (password.length < 8) tip = "Use at least 8 characters.";
  else if (usesPersonal) tip = "Leave your name and email out of your password.";
  else if (isCommon) tip = "This is one of the first passwords attackers try. Pick something less common.";
  else if (clamped < 4)
    tip =
      classes < 4
        ? "Mix in upper and lower case, a number and a symbol to make it stronger."
        : "Add a few more characters to make it even stronger.";

  return { score: clamped, label: STRENGTH_LABEL[clamped], checks, tip };
}

/** Words for suggested passphrases: short, common, easy to type. */
const WORDS = (
  "acorn amber anchor apple arrow atlas autumn badge bamboo banjo basil beacon berry bison blossom breeze brick " +
  "bridge bubble cactus camel candle canyon carbon cargo castle cedar cherry cobalt comet copper coral cosmic " +
  "cotton crane crystal cube daisy delta denim desert dolphin dragon drift eagle echo ember falcon fern fiddle " +
  "flint forest fossil fox galaxy garnet ginger glacier globe granite gravel harbor hazel helium heron honey " +
  "horizon iceberg indigo island ivory jade jasmine jelly jungle kayak kernel kettle kiwi koala lagoon lantern " +
  "lemon lilac linen lotus lunar magnet mango maple marble meadow meteor mint mocha monsoon mosaic nebula " +
  "nectar nickel noodle nutmeg oasis ocean olive onyx opal orbit orchid otter oyster paddle panda papaya pebble " +
  "pepper piano pilot pixel planet plaza plum polar poppy prairie prism pumpkin quartz quill quiver radar " +
  "raven reef ribbon river rocket ruby saffron salmon sapphire satin scarlet sequoia shadow signal silver " +
  "sketch sparrow spice spiral spruce stellar summit sunset tango thunder tiger timber topaz tulip tundra " +
  "turtle umber velvet violet vortex walnut willow window winter wizard yarrow zephyr zinc"
).split(" ");

const SYMBOLS = "!#$%&*-_?";

/**
 * A random, easy-to-remember strong password like "Maple-Orbit-Lantern-Quill-47!".
 * Uses the browser's secure random numbers; nothing is sent anywhere.
 */
export function suggestPassword(): string {
  const random = (n: number) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % n;
  };
  const words = Array.from({ length: 4 }, () => {
    const w = WORDS[random(WORDS.length)];
    return w[0].toUpperCase() + w.slice(1);
  });
  return `${words.join("-")}-${10 + random(90)}${SYMBOLS[random(SYMBOLS.length)]}`;
}

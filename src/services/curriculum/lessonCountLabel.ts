export function lessonCountLabel(count: number, lang: "fr" | "en"): string {
  const normalized =
    !Number.isFinite(count) || count < 0 ? 0 : Math.floor(count);

  if (lang === "fr") {
    const noun = normalized < 2 ? "leçon" : "leçons";
    return `${normalized} ${noun}`;
  }

  const noun = normalized === 1 ? "lesson" : "lessons";
  return `${normalized} ${noun}`;
}

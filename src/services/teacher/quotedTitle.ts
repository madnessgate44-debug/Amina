const ARABIC_SCRIPT_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

const GUILLEMETS_REGEX = /[«»]/g;

export function quotedLessonTitleFr(title: string): string {
  if (ARABIC_SCRIPT_REGEX.test(title)) {
    return "cette leçon";
  }

  const normalized = title.replace(GUILLEMETS_REGEX, "").trim();
  if (!normalized) {
    return "cette leçon";
  }

  return `\u00AB\u00A0${normalized}\u00A0\u00BB`;
}

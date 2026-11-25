// src/utils/guillemets.ts

export function wrapGuillemets(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) {
    return "";
  }

  if (trimmed.includes("\u00AB") || trimmed.includes("\u00BB") || trimmed.includes('"')) {
    return trimmed;
  }

  return `\u00AB${trimmed}\u00BB`;
}

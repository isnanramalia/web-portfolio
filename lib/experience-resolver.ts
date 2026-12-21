/**
 * Matches a company or institution name against folder names discovered under `public/experience/`.
 */
export function resolveExperienceImages(
  orgName: string,
  mediaMap: Record<string, string[]>,
): string[] {
  const lower = orgName.toLowerCase();

  // Explicit alias rules aligned with folders in public/experience/
  if (lower.includes("bni") && mediaMap["bni"]) {
    return mediaMap["bni"];
  }
  if (lower.includes("srland") && mediaMap["srland"]) {
    return mediaMap["srland"];
  }
  if (
    (lower.includes("teknik elektro") || lower.includes("telektro")) &&
    mediaMap["telektro"]
  ) {
    return mediaMap["telektro"];
  }
  if (lower.includes("leolit") && mediaMap["leolit"]) {
    return mediaMap["leolit"];
  }
  if (lower.includes("bengkel") && mediaMap["bengkel-koding"]) {
    return mediaMap["bengkel-koding"];
  }
  if (lower.includes("dian nuswantoro") && mediaMap["dian-nuswantoro"]) {
    return mediaMap["dian-nuswantoro"];
  }

  // Generic fuzzy slug match for any newly added folders
  const slug = lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const [folder, files] of Object.entries(mediaMap)) {
    const fSlug = folder.toLowerCase();
    if (slug.includes(fSlug) || fSlug.includes(slug)) {
      return files;
    }
  }

  return [];
}

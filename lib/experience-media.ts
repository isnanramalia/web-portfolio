import fs from "fs";
import path from "path";

const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|avif|svg)$/i;

/**
 * Dynamically scans `public/experience/<folder>/*` on the server
 * and returns a map of folder name -> array of public URL paths.
 */
export function getExperienceMediaMap(): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const baseDir = path.join(process.cwd(), "public", "experience");

  try {
    if (!fs.existsSync(baseDir)) return result;

    const entries = fs.readdirSync(baseDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const folderName = entry.name;
      const folderPath = path.join(baseDir, folderName);
      const files = fs
        .readdirSync(folderPath, { withFileTypes: true })
        .filter((f) => f.isFile() && IMAGE_EXT_REGEX.test(f.name))
        .map((f) => `/experience/${folderName}/${encodeURIComponent(f.name)}`)
        .sort();

      if (files.length > 0) {
        result[folderName] = files;
      }
    }
  } catch {
    return result;
  }

  return result;
}

/**
 * Dynamically scans `public/isna/*` on the server
 * and returns an array of public image URLs for the About Me gallery.
 */
export function getIsnaGalleryPhotos(): string[] {
  const baseDir = path.join(process.cwd(), "public", "isna");
  try {
    if (!fs.existsSync(baseDir)) return [];
    return fs
      .readdirSync(baseDir, { withFileTypes: true })
      .filter((f) => f.isFile() && IMAGE_EXT_REGEX.test(f.name))
      .map((f) => `/isna/${encodeURIComponent(f.name)}`)
      .sort();
  } catch {
    return [];
  }
}

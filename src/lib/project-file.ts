import type { Project } from "../types";

const FILE_VERSION = 2;

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

/**
 * Downloads the project as a `.appshots` JSON file.
 */
export function exportProjectToFile(project: Project): void {
  const wrapper = {
    version: FILE_VERSION,
    exportedAt: Date.now(),
    project,
  };

  const json = JSON.stringify(wrapper, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const sanitizedName = project.name
    .replace(/[^a-zA-Z0-9_\- ]/g, "")
    .replace(/\s+/g, "-")
    .toLowerCase() || "project";

  const a = document.createElement("a");
  a.href = url;
  a.download = `${sanitizedName}.appshots`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Reads a `.appshots` file and returns a sanitized Project with fresh IDs.
 */
export async function importProjectFromFile(file: File): Promise<Project> {
  const text = await file.text();
  const data = JSON.parse(text);

  if (data.version !== FILE_VERSION) {
    throw new Error(`Unsupported file version: ${data.version}`);
  }

  const project = data.project as Project;

  if (
    !project ||
    !Array.isArray(project.screenshots) ||
    project.screenshots.length === 0
  ) {
    throw new Error("Invalid project file: missing screenshots");
  }

  // Assign fresh IDs to avoid collisions
  const now = Date.now();
  const newProject: Project = {
    ...project,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    screenshots: project.screenshots.map((s) => {
      const newScreenshotId = generateId();
      return {
        ...s,
        id: newScreenshotId,
        overlayImages: s.overlayImages.map((img) => ({
          ...img,
          id: generateId(),
        })),
      };
    }),
  };

  // Point activeScreenshotId to the first screenshot
  newProject.activeScreenshotId = newProject.screenshots[0].id;

  return newProject;
}

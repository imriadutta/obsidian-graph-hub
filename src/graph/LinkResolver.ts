import { GraphHubSettings } from "../settings/PluginSettings";
import { FolderNodeInfo, FolderScanner } from "./FolderScanner";

export class LinkResolver {
  private settings: GraphHubSettings;

  constructor(settings: GraphHubSettings) {
    this.settings = settings;
  }

  public updateSettings(settings: GraphHubSettings): void {
    this.settings = settings;
  }

  public generateHubSectionContent(
    folderInfo: FolderNodeInfo,
    scanner: FolderScanner
  ): string {
    const lines: string[] = [];

    lines.push(this.settings.startMarker);
    lines.push("");
    lines.push("#graph-hub");
    lines.push("");

    if (this.settings.linkSubfolders && folderInfo.subfolders.length > 0) {
      if (this.settings.foldersHeader) {
        lines.push(this.settings.foldersHeader);
      }
      for (const subfolder of folderInfo.subfolders) {
        const hubFileName = scanner.getHubFileNameForFolder(subfolder);
        const hubBasename = hubFileName.endsWith(".md")
          ? hubFileName.slice(0, -3)
          : hubFileName;

        if (this.settings.hideHubNotes || hubBasename !== subfolder.name) {
          lines.push(`- [[${hubBasename}|${subfolder.name}]]`);
        } else {
          lines.push(`- [[${hubBasename}]]`);
        }
      }
      lines.push("");
    }

    if (this.settings.linkNotes && folderInfo.notes.length > 0) {
      if (this.settings.notesHeader) {
        lines.push(this.settings.notesHeader);
      }
      for (const note of folderInfo.notes) {
        lines.push(`- [[${note.basename}]]`);
      }
      lines.push("");
    }

    lines.push(this.settings.endMarker);

    return lines.join("\n");
  }

  public generateParentSectionContent(
    parentHubBasename: string,
    parentHubPath: string,
    parentFolderName?: string
  ): string {
    const lines: string[] = [];

    lines.push(this.settings.startMarker);
    lines.push("");

    if (this.settings.parentLinkHeader) {
      lines.push(this.settings.parentLinkHeader);
    }

    const displayName =
      parentFolderName ||
      (parentHubBasename.startsWith(".")
        ? parentHubBasename.substring(1)
        : parentHubBasename);

    if (this.settings.hideHubNotes || parentHubBasename !== displayName) {
      lines.push(`- [[${parentHubBasename}|${displayName}]]`);
    } else {
      lines.push(`- [[${parentHubBasename}]]`);
    }

    lines.push("");
    lines.push(this.settings.endMarker);

    return lines.join("\n");
  }

  public updateContentWithSection(
    originalContent: string,
    generatedSection: string
  ): string {
    const startIdx = originalContent.indexOf(this.settings.startMarker);
    const endIdx = originalContent.indexOf(this.settings.endMarker);

    if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
      const before = originalContent.substring(0, startIdx).trimEnd();
      const after = originalContent
        .substring(endIdx + this.settings.endMarker.length)
        .trimStart();

      const prefix = before.length > 0 ? before + "\n\n" : "";
      const suffix = after.length > 0 ? "\n\n" + after : "";

      return prefix + generatedSection + suffix;
    }

    // Append to bottom if no markers exist
    const trimmedOriginal = originalContent.trimEnd();
    if (trimmedOriginal.length === 0) {
      return generatedSection;
    }

    return trimmedOriginal + "\n\n" + generatedSection;
  }

  public removeGeneratedSection(originalContent: string): string {
    const startIdx = originalContent.indexOf(this.settings.startMarker);
    const endIdx = originalContent.indexOf(this.settings.endMarker);

    if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
      const before = originalContent.substring(0, startIdx).trimEnd();
      const after = originalContent
        .substring(endIdx + this.settings.endMarker.length)
        .trimStart();

      if (before.length === 0) return after;
      if (after.length === 0) return before;
      return before + "\n\n" + after;
    }

    return originalContent;
  }
}

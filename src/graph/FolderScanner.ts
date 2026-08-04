import { TFolder, TFile, Vault } from "obsidian";
import { GraphHubSettings } from "../settings/PluginSettings";

export interface FolderNodeInfo {
  folder: TFolder;
  hubFilePath: string;
  hubFileName: string;
  subfolders: TFolder[];
  notes: TFile[];
}

export class FolderScanner {
  private vault: Vault;
  private settings: GraphHubSettings;

  constructor(vault: Vault, settings: GraphHubSettings) {
    this.vault = vault;
    this.settings = settings;
  }

  public updateSettings(settings: GraphHubSettings): void {
    this.settings = settings;
  }

  public isFolderIgnored(folder: TFolder): boolean {
    if (folder.isRoot()) {
      return false;
    }

    const folderName = folder.name;
    const folderPath = folder.path;

    if (this.settings.ignoreHiddenFolders && folderName.startsWith(".")) {
      return true;
    }

    // Ignore default "Untitled" folders to avoid generating placeholder hub notes
    if (folderName === "Untitled" || folderName.startsWith("Untitled ")) {
      return true;
    }

    for (const excluded of this.settings.excludedPaths) {
      if (!excluded) continue;
      const lowerExcluded = excluded.toLowerCase();
      if (
        folderName.toLowerCase() === lowerExcluded ||
        folderPath.toLowerCase() === lowerExcluded ||
        folderPath.toLowerCase().startsWith(lowerExcluded + "/")
      ) {
        return true;
      }
    }

    return false;
  }

  public getHubFileNameForFolderName(folderName: string): string {
    const strategy = this.settings.hubNamingStrategy;
    let baseFileName = "";

    switch (strategy) {
      case "index":
        baseFileName = "index.md";
        break;
      case "readme":
        baseFileName = "README.md";
        break;
      case "custom":
        baseFileName = this.settings.customHubFileName.endsWith(".md")
          ? this.settings.customHubFileName
          : `${this.settings.customHubFileName}.md`;
        break;
      case "folder-name":
      default:
        baseFileName = `${folderName}.md`;
        break;
    }

    if (this.settings.hideHubNotes) {
      return baseFileName.startsWith(".") ? baseFileName : `.${baseFileName}`;
    } else {
      return baseFileName.startsWith(".") ? baseFileName.substring(1) : baseFileName;
    }
  }


  public getHubFileNameForFolder(folder: TFolder): string {
    let nameWithoutExt = folder.isRoot() ? this.vault.getName() : folder.name;
    return this.getHubFileNameForFolderName(nameWithoutExt);
  }


  public getHubFilePathForFolder(folder: TFolder): string {
    const fileName = this.getHubFileNameForFolder(folder);
    if (folder.isRoot()) {
      return fileName;
    }
    return `${folder.path}/${fileName}`;
  }

  public scanFolder(folder: TFolder): FolderNodeInfo | null {
    if (this.isFolderIgnored(folder)) {
      return null;
    }

    const hubFilePath = this.getHubFilePathForFolder(folder);
    const hubFileName = this.getHubFileNameForFolder(folder);

    const subfolders: TFolder[] = [];
    const notes: TFile[] = [];

    for (const child of folder.children) {
      if (child instanceof TFolder) {
        if (!this.isFolderIgnored(child)) {
          subfolders.push(child);
        }
      } else if (child instanceof TFile) {
        if (child.extension === "md") {
          // Exclude the hub note itself from being listed as a note inside its own folder
          if (child.path !== hubFilePath) {
            notes.push(child);
          }
        }
      }
    }

    // Sort subfolders and notes alphabetically
    subfolders.sort((a, b) => a.name.localeCompare(b.name));
    notes.sort((a, b) => a.basename.localeCompare(b.basename));

    return {
      folder,
      hubFilePath,
      hubFileName,
      subfolders,
      notes,
    };
  }

  public scanAllFolders(): FolderNodeInfo[] {
    const results: FolderNodeInfo[] = [];
    const queue: TFolder[] = [];

    const root = this.vault.getRoot();
    if (root) {
      queue.push(root);
    }

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) continue;

      const scanned = this.scanFolder(current);
      if (scanned) {
        results.push(scanned);
        for (const subfolder of scanned.subfolders) {
          queue.push(subfolder);
        }
      }
    }

    return results;
  }
}

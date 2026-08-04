import { App, PluginSettingTab, Setting } from "obsidian";
import type GraphHubPlugin from "../main";

export type HubNamingStrategy = "folder-name" | "index" | "readme" | "custom";

export interface GraphHubSettings {
  hubNamingStrategy: HubNamingStrategy;
  customHubFileName: string;
  hideHubNotes: boolean;
  autoGenerateOnEvents: boolean;
  autoGenerateOnLoad: boolean;
  linkSubfolders: boolean;
  linkNotes: boolean;
  linkNotesToParent: boolean;
  parentLinkHeader: string;
  foldersHeader: string;
  notesHeader: string;
  ignoreHiddenFolders: boolean;
  ignoreAttachments: boolean;
  ignoreTemplates: boolean;
  excludedPaths: string[];
  startMarker: string;
  endMarker: string;
}

export const DEFAULT_SETTINGS: GraphHubSettings = {
  hubNamingStrategy: "folder-name",
  customHubFileName: "hub.md",
  hideHubNotes: true,
  autoGenerateOnEvents: true,
  autoGenerateOnLoad: true,
  linkSubfolders: true,
  linkNotes: true,
  linkNotesToParent: true,
  parentLinkHeader: "## Parent Folder",
  foldersHeader: "## Folders",
  notesHeader: "## Notes",
  ignoreHiddenFolders: true,
  ignoreAttachments: true,
  ignoreTemplates: true,
  excludedPaths: [],
  startMarker: "<!-- AUTO-GENERATED START -->",
  endMarker: "<!-- AUTO-GENERATED END -->",
};


export class GraphHubSettingTab extends PluginSettingTab {
  plugin: GraphHubPlugin;

  constructor(app: App, plugin: GraphHubPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl).setName("Graph Hub Settings").setHeading();

    new Setting(containerEl)
      .setName("Hub note naming convention")
      .setDesc("Choose how hub notes are named inside each folder")
      .addDropdown((dropdown) =>
        dropdown
          .addOption("folder-name", "Folder Name (e.g. FolderName.md)")
          .addOption("index", "index.md")
          .addOption("readme", "README.md")
          .addOption("custom", "Custom filename")
          .setValue(this.plugin.settings.hubNamingStrategy)
          .onChange(async (value) => {
            this.plugin.settings.hubNamingStrategy = value as HubNamingStrategy;
            await this.plugin.saveSettings();
            this.display();
          })
      );

    if (this.plugin.settings.hubNamingStrategy === "custom") {
      new Setting(containerEl)
        .setName("Custom hub filename")
        .setDesc("Filename to use for folder hub notes")
        .addText((text) =>
          text
            .setPlaceholder("hub.md")
            .setValue(this.plugin.settings.customHubFileName)
            .onChange(async (value) => {
              this.plugin.settings.customHubFileName = value.trim();
              await this.plugin.saveSettings();
            })
        );
    }

    new Setting(containerEl)
      .setName("Hide hub notes in File Explorer")
      .setDesc("Prefix hub notes with a dot (e.g. .FolderName.md) so Obsidian hides them from the sidebar by default")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.hideHubNotes)
          .onChange(async (value) => {
            this.plugin.settings.hideHubNotes = value;
            await this.plugin.saveSettings();
          })
      );


    new Setting(containerEl).setName("Automation & Behavior").setHeading();

    new Setting(containerEl)
      .setName("Auto-generate on vault events")
      .setDesc("Automatically update hub notes when files are created, renamed, or deleted")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoGenerateOnEvents)
          .onChange(async (value) => {
            this.plugin.settings.autoGenerateOnEvents = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Auto-generate on plugin load")
      .setDesc("Automatically build or refresh hub notes when Obsidian loads")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoGenerateOnLoad)
          .onChange(async (value) => {
            this.plugin.settings.autoGenerateOnLoad = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl).setName("Hierarchy Links Options").setHeading();

    new Setting(containerEl)
      .setName("Link subfolders")
      .setDesc("Include links from folder hub notes to subfolder hub notes")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.linkSubfolders)
          .onChange(async (value) => {
            this.plugin.settings.linkSubfolders = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Link notes")
      .setDesc("Include links from folder hub notes to individual notes inside the folder")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.linkNotes)
          .onChange(async (value) => {
            this.plugin.settings.linkNotes = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Link notes back to parent folder")
      .setDesc("Automatically append parent folder link inside child notes")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.linkNotesToParent)
          .onChange(async (value) => {
            this.plugin.settings.linkNotesToParent = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl).setName("Section Headers").setHeading();

    new Setting(containerEl)
      .setName("Parent folder section header")
      .setDesc("Heading used in child notes for parent folder backlink")
      .addText((text) =>
        text
          .setValue(this.plugin.settings.parentLinkHeader)
          .onChange(async (value) => {
            this.plugin.settings.parentLinkHeader = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Folders section header")
      .setDesc("Heading used in hub notes for subfolders")
      .addText((text) =>
        text
          .setValue(this.plugin.settings.foldersHeader)
          .onChange(async (value) => {
            this.plugin.settings.foldersHeader = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Notes section header")
      .setDesc("Heading used in hub notes for child notes")
      .addText((text) =>
        text
          .setValue(this.plugin.settings.notesHeader)
          .onChange(async (value) => {
            this.plugin.settings.notesHeader = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl).setName("Exclusions").setHeading();

    new Setting(containerEl)
      .setName("Ignore hidden folders")
      .setDesc("Ignore folders starting with '.' (dot)")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.ignoreHiddenFolders)
          .onChange(async (value) => {
            this.plugin.settings.ignoreHiddenFolders = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Excluded paths")
      .setDesc("Comma or newline separated list of folder paths or names to ignore")
      .addTextArea((text) =>
        text
          .setPlaceholder("templates, attachments, draft-folder")
          .setValue(this.plugin.settings.excludedPaths.join("\n"))
          .onChange(async (value) => {
            this.plugin.settings.excludedPaths = value
              .split(/[\n,]/)
              .map((s) => s.trim())
              .filter((s) => s.length > 0);
            await this.plugin.saveSettings();
          })
      );
  }
}

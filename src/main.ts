import { Plugin, TAbstractFile, TFile, TFolder, debounce } from "obsidian";
import {
  DEFAULT_SETTINGS,
  GraphHubSettings,
  GraphHubSettingTab,
} from "./settings/PluginSettings";
import { GraphBuilder } from "./graph/GraphBuilder";
import { registerCommands } from "./commands/CommandRegistry";

export default class GraphHubPlugin extends Plugin {
  settings: GraphHubSettings = DEFAULT_SETTINGS;
  graphBuilder!: GraphBuilder;

  private debouncedRebuild = debounce(
    async () => {
      if (this.settings.autoGenerateOnEvents) {
        await this.graphBuilder.rebuildVault();
      }
    },
    1000,
    false
  );

  async onload(): Promise<void> {
    await this.loadSettings();

    this.graphBuilder = new GraphBuilder(this.app.vault, this.settings);

    this.addSettingTab(new GraphHubSettingTab(this.app, this));
    registerCommands(this, this.graphBuilder);

    this.registerVaultEvents();

    this.app.workspace.onLayoutReady(async () => {
      if (this.settings.autoGenerateOnLoad) {
        await this.graphBuilder.rebuildVault();
      }
    });
  }

  onunload(): void {
    // Clean up plugin resources if needed
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    if (this.graphBuilder) {
      this.graphBuilder.updateSettings(this.settings);
    }
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    if (this.graphBuilder) {
      this.graphBuilder.updateSettings(this.settings);
    }
  }

  private registerVaultEvents(): void {
    this.registerEvent(
      this.app.vault.on("create", (file: TAbstractFile) => {
        this.handleVaultChange(file);
      })
    );

    this.registerEvent(
      this.app.vault.on("delete", (file: TAbstractFile) => {
        if (!this.settings.autoGenerateOnEvents) return;
        if (file.parent) {
          this.graphBuilder.updateFolder(file.parent);
        }
        this.debouncedRebuild();
      })
    );

    this.registerEvent(
      this.app.vault.on("rename", async (file: TAbstractFile, oldPath: string) => {
        if (!this.settings.autoGenerateOnEvents) return;
        if (file instanceof TFolder) {
          await this.graphBuilder.handleFolderRename(file, oldPath);
        } else if (file instanceof TFile) {
          await this.graphBuilder.handleFileRename(file, oldPath);
        }
        this.debouncedRebuild();
      })
    );
  }



  private handleVaultChange(file: TAbstractFile): void {
    if (!this.settings.autoGenerateOnEvents) {
      return;
    }

    // Ignore self-modifications to avoid infinite event loops
    const hubFileName = this.graphBuilder["scanner"].getHubFileNameForFolder(
      file instanceof TFolder ? file : (file.parent || this.app.vault.getRoot())
    );

    if (file.name === hubFileName) {
      return;
    }

    this.debouncedRebuild();
  }
}

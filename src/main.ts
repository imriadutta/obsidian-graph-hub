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

    this.graphBuilder = new GraphBuilder(this.app, this.settings);

    this.addSettingTab(new GraphHubSettingTab(this.app, this));
    registerCommands(this, this.graphBuilder);

    this.registerVaultEvents();

    this.app.workspace.onLayoutReady(async () => {
      await this.configureGraphColorGroup();
      if (this.settings.autoGenerateOnLoad) {
        await this.graphBuilder.rebuildVault();
      }
    });
  }

  private async configureGraphColorGroup(): Promise<void> {
    try {
      const graphConfigPath = `${this.app.vault.configDir}/graph.json`;
      const adapter = this.app.vault.adapter;
      
      if (await adapter.exists(graphConfigPath)) {
        const content = await adapter.read(graphConfigPath);
        const config = JSON.parse(content) as {
          colorGroups?: Array<{ query: string; color: { a: number; rgb: number } }>;
        };
        
        let colorGroups = config.colorGroups || [];
        const exists = colorGroups.some((g: { query: string }) => g.query === "tag:#graph-hub");
        if (!exists) {
          // Add color group (Teal: #00E5FF -> rgb: 58879)
          colorGroups.push({
            query: "tag:#graph-hub",
            color: {
              a: 1,
              rgb: 58879
            }
          });
          config.colorGroups = colorGroups;
          await adapter.write(graphConfigPath, JSON.stringify(config, null, 2));

          // Update in-memory settings of the active graph instance so it applies instantly
          interface InternalGraphPlugin {
            enabled: boolean;
            instance?: {
              settings?: {
                colorGroups?: Array<{ query: string; color: { a: number; rgb: number } }>;
              };
            };
          }
          interface ObsidianApp {
            internalPlugins?: {
              plugins?: {
                graph?: InternalGraphPlugin;
              };
            };
          }
          const appWithInternal = this.app as unknown as ObsidianApp;
          const graphPlugin = appWithInternal.internalPlugins?.plugins?.graph;
          if (graphPlugin && graphPlugin.enabled && graphPlugin.instance) {
            const instance = graphPlugin.instance;
            if (instance.settings) {
              instance.settings.colorGroups = colorGroups;
            }
            const activeLeaves = this.app.workspace.getLeavesOfType("graph");
            for (const leaf of activeLeaves) {
              const view = leaf.view as unknown as { updateGraph?: () => void };
              if (view && typeof view.updateGraph === "function") {
                view.updateGraph();
              }
            }
          }
        }
      }
    } catch (err) {
      console.error("Graph Hub: Failed to configure graph.json color groups on disk", err);
    }
  }

  onunload(): void {
    // Clean up plugin resources if needed
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<GraphHubSettings> | null);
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
          void this.graphBuilder.updateFolder(file.parent);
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

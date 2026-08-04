import { Plugin } from "obsidian";
import { GraphBuilder } from "../graph/GraphBuilder";

export function registerCommands(plugin: Plugin, graphBuilder: GraphBuilder): void {
  plugin.addCommand({
    id: "refresh-folder-hierarchy",
    name: "Refresh folder hierarchy",
    callback: async () => {
      await graphBuilder.rebuildVault();
    },
  });

  plugin.addCommand({
    id: "create-missing-hub-notes",
    name: "Create missing hub notes",
    callback: async () => {
      await graphBuilder.createMissingHubNotes();
    },
  });

  plugin.addCommand({
    id: "rebuild-entire-vault",
    name: "Rebuild entire vault graph hubs",
    callback: async () => {
      await graphBuilder.rebuildVault();
    },
  });

  plugin.addCommand({
    id: "convert-links-to-permanent",
    name: "Convert generated links to permanent wiki links",
    callback: async () => {
      await graphBuilder.convertToRealLinks();
    },
  });

  plugin.addCommand({
    id: "remove-generated-sections",
    name: "Remove generated sections from all notes",
    callback: async () => {
      await graphBuilder.removeAllGeneratedSections();
    },
  });
}

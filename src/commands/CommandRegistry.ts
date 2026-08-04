import { Plugin } from "obsidian";
import { GraphBuilder } from "../graph/GraphBuilder";

export function registerCommands(plugin: Plugin, graphBuilder: GraphBuilder): void {
  plugin.addCommand({
    id: "refresh-folder-hierarchy",
    name: "Refresh folder hierarchy",
    callback: async () => {
      console.log("Obsidian Graph Hub: Executing Refresh folder hierarchy command");
      await graphBuilder.rebuildVault();
    },
  });

  plugin.addCommand({
    id: "create-missing-hub-notes",
    name: "Create missing hub notes",
    callback: async () => {
      console.log("Obsidian Graph Hub: Executing Create missing hub notes command");
      await graphBuilder.createMissingHubNotes();
    },
  });

  plugin.addCommand({
    id: "rebuild-entire-vault",
    name: "Rebuild entire vault graph hubs",
    callback: async () => {
      console.log("Obsidian Graph Hub: Executing Rebuild entire vault command");
      await graphBuilder.rebuildVault();
    },
  });

  plugin.addCommand({
    id: "convert-links-to-permanent",
    name: "Convert generated links to permanent wiki links",
    callback: async () => {
      console.log("Obsidian Graph Hub: Executing Convert links to permanent command");
      await graphBuilder.convertToRealLinks();
    },
  });

  plugin.addCommand({
    id: "remove-generated-sections",
    name: "Remove generated sections from all notes",
    callback: async () => {
      console.log("Obsidian Graph Hub: Executing Remove generated sections command");
      await graphBuilder.removeAllGeneratedSections();
    },
  });
}

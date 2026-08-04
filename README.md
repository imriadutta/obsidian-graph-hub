# Obsidian Graph Hub

Obsidian Graph Hub (named **Graph Hub** inside Obsidian) is a community plugin that automatically creates and maintains folder hub notes. These notes act as central structural hubs, automatically linking folders to their subfolders and child notes to construct a clean, traversable hierarchy within Obsidian's Graph View.

## Key Features

- **Automated Directory Hubs**: Automatically generates a index/hub note for every folder in your vault.
- **Dynamic Hierarchy Building**: Maintains links from parent folders to subfolder hub notes, and folder hub notes to their child notes.
- **Backlinks to Parent Folders**: Automatically appends parent folder links to individual notes, creating upward traversal.
- **Automatic Graph View Coloring**: Appends a `#graph-hub` tag to all generated hub notes and programmatically registers a Teal color group rule in Obsidian's native Graph View settings, ensuring your folder hubs are instantly distinguishable on the graph.
- **Intelligent File Renaming**: Detects folder renaming events on the fly and immediately renames corresponding hub notes, safely updating internal titles and preserving Obsidian's link refactoring.
- **Exclusion Filters**: Exclude hidden folders, attachments, templates, or custom directory paths from the hierarchy.
- **Leading/Trailing Edge Synchronization**: Safely debounces full vault scans to trailing-edge events, preventing race conditions and optimizing performance during bulk file operations.

## Naming Strategies

Through the plugin settings, you can choose how hub notes are named:
- **Folder Name** (Default): Uses the folder's name (e.g., `Folder/Folder.md`).
- **index**: Uses index files (e.g., `Folder/index.md`).
- **README**: Uses readme files (e.g., `Folder/README.md`).
- **Custom**: Allows a custom filename (e.g., `Folder/hub.md`).

You can also toggle **"Hide hub notes in File Explorer"** to prefix the filenames with a dot (e.g., `.Folder.md`), hiding them from the folder tree while preserving their presence in the Graph.

## Settings Configuration

- **Auto-generate on vault events**: Instantly updates hub notes when folders or notes are created, renamed, or deleted.
- **Auto-generate on plugin load**: Performs a vault-wide refresh when Obsidian starts up.
- **Link subfolders**: Toggles links from parent hubs to subfolder hubs.
- **Link notes**: Toggles links from folder hubs to individual child notes.
- **Link notes back to parent folder**: Appends parent folder backlinks to child notes.
- **Section Headers**: Customize the markdown headings (e.g., `## Folders`, `## Notes`, `## Parent Folder`).
- **Excluded Paths**: Exclude specific directories (e.g., template or attachment folders).

## Command Palette Actions

The plugin registers five utility commands:
1. **Refresh folder hierarchy**: Performs an incremental scan and rebuild of the vault hierarchy.
2. **Rebuild entire vault graph hubs**: Performs a full vault-wide refresh of all hub note connections.
3. **Create missing hub notes**: Scans and generates hub notes only for folders that do not currently have them.
4. **Convert generated links to permanent wiki links**: Replaces auto-generation markers with permanent markdown links so notes keep their links even if the plugin is uninstalled.
5. **Remove generated sections from all notes**: Completely strips out all auto-generated link blocks from your notes.

## Installation

### From Obsidian Community Plugins (Recommended)
1. Open Obsidian **Settings**.
2. Go to **Community plugins** and ensure they are enabled.
3. Click **Browse** and search for **Graph Hub**.
4. Click **Install**, and then click **Enable**.

### Manual Installation
For manual installations (e.g. testing releases from source):
1. Download `main.js`, `manifest.json`, and `styles.css` from the latest release.
2. Create a folder named `obsidian-graph-hub` inside your vault's `.obsidian/plugins/` directory.
3. Copy the downloaded files into that folder.
4. Go to **Settings -> Community plugins** and enable **Graph Hub**.

## Support

If you find this plugin useful and want to support its development, you can buy me a coffee:

[Buy Me A Coffee](https://www.buymeacoffee.com/imriadutta)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

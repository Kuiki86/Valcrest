# UI asset import

1. Upload the original ZIP as an asset to an existing GitHub release (browser or authenticated gh CLI). This is the required binary ingress; the workflow cannot read files in a ChatGPT sandbox.
2. Compute SHA256 locally (sha256sum or PowerShell Get-FileHash -Algorithm SHA256).
3. After this workflow is merged into main, open Actions > Import UI asset package > Run workflow. Enter release tag, exact ZIP filename, SHA256, expected WebP count and new package ID (e.g. filigran-qa2).
4. The importer validates CRC, archive paths, duplicate names, expansion limits, WebP decoding and count; it preserves original image bytes and records per-file SHA256 and dimensions.
5. The workflow pushes a separate assets/import-PACK-RUN_ID branch. Open a PR and review the manifest, visual quality and intended CSS mapping. Existing assets are not overwritten. Activate only after browser and game regression pass.
6. No automatic main merge; revert the CSS activation commit for rollback.

Local alternative: install Pillow 11.3.0 and run python tools/import_ui_assets.py PACKAGE.zip --sha256 HASH --count 28 --pack filigran-qa2 (dry run). Add --apply to write the versioned folder, then commit on an import branch.

The ZIP must contain only the intended WebP assets among its WebP entries; preview PNGs and other non-WebP entries are ignored, not executed. Duplicate WebP basenames are rejected. The archive checksum must come from the original trusted package, not the downloaded copy.

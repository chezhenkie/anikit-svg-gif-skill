# Binary

The release page also carries a skill bundle that already contains this binary at `bin/anikit` (`bin/anikit.exe` on Windows). The manual download below is for a clone or a single binary. The bundle carries `LICENSE` for the skill and `references/LICENSE-DejaVu.txt` for the embedded face; a single binary carries the crate notices in `--licences`.

This folder holds the `anikit` binary for the host, copied from a release asset:

| Platform | Asset | Name here |
|---|---|---|
| Linux x86_64, glibc or musl | `anikit-linux-x86_64` | `anikit` |
| Linux arm, musl | `anikit-linux-arm` | `anikit` |
| Windows x86_64 | `anikit-windows-x86_64.exe` | `anikit.exe` |
| Windows arm | `anikit-windows-arm.exe` | `anikit.exe` |
| macOS arm | `anikit-macos-arm` | `anikit` |

A fresh clone has no binary in this folder. If there is none for the host, the platform is unsupported: the skill does not build or download one while making an animation.

```sh
gh release download v0.8.7 --repo chezhenkie/anikit-svg-gif-skill --pattern anikit-linux-x86_64 --output agent-skill/bin/anikit
chmod +x agent-skill/bin/anikit
gh release download v0.8.7 --repo chezhenkie/anikit-svg-gif-skill --pattern SHA256SUMS
sha256sum -c SHA256SUMS --ignore-missing
```

On Windows compare `Get-FileHash agent-skill/bin/anikit.exe -Algorithm SHA256` with the `anikit-windows-x86_64.exe` line in `SHA256SUMS`.

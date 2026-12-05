use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

fn main() {
    println!("cargo:rerun-if-changed=../../../agent-skill/SKILL.md");
    if env::var("CARGO_CFG_TARGET_OS").as_deref() != Ok("windows") {
        return;
    }
    let version = skill_version().or_else(|| env::var("CARGO_PKG_VERSION").ok());
    let Some(version) = version else { return };
    let Some(rc) = find_rc() else {
        println!("cargo:warning=rc.exe not found, the exe gets no version resource");
        return;
    };
    let out = PathBuf::from(env::var("OUT_DIR").expect("OUT_DIR"));
    let src = out.join("anikit-version.rc");
    let res = out.join("anikit-version.res");
    fs::write(&src, resource_text(&version)).expect("write version.rc");
    let ok = Command::new(&rc)
        .arg("/nologo")
        .arg(format!("/fo{}", res.display()))
        .arg(&src)
        .status()
        .map(|s| s.success())
        .unwrap_or(false);
    if ok {
        println!("cargo:rustc-link-arg={}", res.display());
    } else {
        println!("cargo:warning=version resource did not build, the exe gets none");
    }
}

fn skill_version() -> Option<String> {
    let path = Path::new("../../../agent-skill/SKILL.md");
    let text = fs::read_to_string(path).ok()?;
    for line in text.lines() {
        let line = line.trim();
        if let Some(rest) = line.strip_prefix("version:") {
            let value = rest.trim().trim_matches('"');
            if !value.is_empty() {
                return Some(value.to_string());
            }
        }
    }
    None
}

fn find_rc() -> Option<PathBuf> {
    if let Ok(path) = env::var("RC") {
        let path = PathBuf::from(path);
        if path.is_file() {
            return Some(path);
        }
    }
    if let Some(path) = env::var_os("PATH") {
        for dir in env::split_paths(&path) {
            let candidate = dir.join("rc.exe");
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }
    for root in ["ProgramFiles(x86)", "ProgramFiles"] {
        let Some(root) = env::var_os(root) else {
            continue;
        };
        let bin = Path::new(&root).join("Windows Kits").join("10").join("bin");
        let Ok(entries) = fs::read_dir(&bin) else {
            continue;
        };
        let mut versions: Vec<PathBuf> = entries.flatten().map(|e| e.path()).collect();
        versions.sort();
        for version in versions.iter().rev() {
            for arch in ["x64", "x86", "arm64"] {
                let candidate = version.join(arch).join("rc.exe");
                if candidate.is_file() {
                    return Some(candidate);
                }
            }
        }
    }
    None
}

fn resource_text(version: &str) -> String {
    let numeric = numeric_version(version);
    format!(
        "1 VERSIONINFO\n\
FILEVERSION {numeric}\n\
PRODUCTVERSION {numeric}\n\
FILEFLAGSMASK 0x3fL\n\
FILEFLAGS 0x0L\n\
FILEOS 0x40004L\n\
FILETYPE 0x1L\n\
FILESUBTYPE 0x0L\n\
BEGIN\n\
  BLOCK \"StringFileInfo\"\n\
  BEGIN\n\
    BLOCK \"040904b0\"\n\
    BEGIN\n\
      VALUE \"FileDescription\", \"anikit\"\n\
      VALUE \"FileVersion\", \"{version}\"\n\
      VALUE \"InternalName\", \"anikit\"\n\
      VALUE \"LegalCopyright\", \"Copyright (c) 2026 westercoder\"\n\
      VALUE \"OriginalFilename\", \"anikit.exe\"\n\
      VALUE \"ProductName\", \"anikit\"\n\
      VALUE \"ProductVersion\", \"{version}\"\n\
    END\n\
  END\n\
  BLOCK \"VarFileInfo\"\n\
  BEGIN\n\
    VALUE \"Translation\", 0x409, 1200\n\
  END\n\
END\n"
    )
}

fn numeric_version(version: &str) -> String {
    let mut parts: Vec<u16> = version
        .split('.')
        .map(|p| p.parse::<u16>().unwrap_or(0))
        .collect();
    parts.resize(4, 0);
    format!("{}, {}, {}, {}", parts[0], parts[1], parts[2], parts[3])
}

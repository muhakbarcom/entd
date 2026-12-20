"""Package only known ENTD sources and generated assets. Run from repository root."""
import hashlib
import json
import subprocess
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("release")
dist = Path("dist")
version = json.loads(Path("package.json").read_text(encoding="utf-8-sig"))["version"]
subprocess.run(["node", "build.mjs", "--starter"], check=True)
checksums = []


def bundle(edition, files):
    path = out / f"entd-{version}-{edition}.zip"
    with ZipFile(path, "w", compression=ZIP_DEFLATED) as archive:
        for name, source in sorted(files.items()):
            archive.write(source, name)
    with ZipFile(path) as archive:
        if archive.testzip() or "LICENSE" not in archive.namelist():
            raise RuntimeError(f"Invalid archive: {path}")
    checksums.append(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}")
    print(path, len(files), "files")


common = ["entd.css", "entd.js", "admin.css", "admin.js", "pages.css",
          "theme.css", "theme.js", "custom.css", "lucide.js", "mark.svg",
          "inter-license.txt", "lucide-license.txt"]
common += [f"inter-latin-{weight}-normal.woff2" for weight in (400, 500, 600, 700)]
base = {f"assets/{name}": dist / "assets" / name for name in common}
base.update({name: Path(name) for name in ["LICENSE", "THIRD_PARTY_NOTICES.md"]})
bundle("starter", {**base, "index.html": out / "starter.html"})
full = dict(base)
for page in Path("src/pages").glob("*.html"):
    full[page.name] = dist / page.name
for file in Path("src/admin").glob("*.js"):
    full["assets/" + file.name] = dist / "assets" / file.name
bundle("full", full)
source = {name: Path(name) for name in [
    ".gitignore", "package.json", "package-lock.json", "build.mjs", "README.md",
    "CONTRIBUTING.md", "CHANGELOG.md", "LICENSE", "THIRD_PARTY_NOTICES.md",
]}
for folder in ["brand", "docs", "scripts", "src", "tests", ".github"]:
    for file in Path(folder).rglob("*"):
        if file.is_file() and file.suffix in {
            ".css", ".js", ".mjs", ".py", ".html", ".svg", ".png", ".md", ".yml"
        }:
            if file.is_symlink() or not file.resolve().is_relative_to(Path.cwd()):
                raise ValueError(file)
            source[file.as_posix()] = file
bundle("source", source)
(out / "SHA256SUMS.txt").write_text("\n".join(checksums) + "\n", encoding="ascii")

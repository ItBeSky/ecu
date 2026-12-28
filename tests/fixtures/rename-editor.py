"""Offline commandlet double. Only the synthetic, non-executable test fixture is accepted."""
import hashlib
import json
import os
from pathlib import Path
import runpy
import sys
from types import SimpleNamespace as NS

fault, project, *args = sys.argv[1:]
# Windows can pass an 8.3 spelling of the temporary directory to the child process.
root = Path.cwd().resolve()
stage = root.name
assert root.parent.parent.name.startswith("ecu-v6-offline-")
assert Path(project).is_absolute() and Path(project).resolve() == root / "RenameLab.uproject"
script = Path(next(a[8:] for a in args if a.startswith("-script=")))
assert script.resolve() == root / "commandlet.py"
log = Path(next(a[8:] for a in args if a.startswith("-abslog=")))
assert log.is_absolute() and log.resolve() == root / "Editor.log"
src = "/Game/Input/Actions/IA_MouseLook"
dst = src + "_V6"
owner = "/Game/Input/IMC_MouseLook"
operations = []
objects = {}


def disk(package):
    path = root / "Content" / (package.removeprefix("/Game/") + ".uasset")
    assert root in path.resolve().parents
    return path


class Asset:
    def __init__(self, package):
        self.package = package

    def get_path_name(self):
        return self.package + "." + self.package.split("/")[-1]

    @property
    def default_key_mappings(self):
        action = dst if disk(owner).read_text() == dst or "rename" in operations else src
        if fault == "stale-binding" and stage == "reload":
            action = src
        if fault == "wrong-recovery" and stage == "restore":
            action = dst
        return NS(mappings=[NS(action=Asset(action), key=NS(get_editor_property=lambda _: "Mouse2D"))])


def lookup(package, *_):
    if not disk(package).is_file():
        return []
    kind = "InputAction" if "/Actions/" in package else "InputMappingContext"
    return [NS(package_name=package, asset_name=package.split("/")[-1],
               asset_class_path=NS(package_name="/Script/EnhancedInput", asset_name=kind),
               is_redirector=lambda: False,
               get_asset=lambda: objects.setdefault(package, Asset(package)))]


def duplicate(old, new):
    assert (stage, old, new) in [
        ("seed", "/Game/Input/IMC_Default", "/Game/BatchOld/IMC_Default"),
        ("occupy", "/Game/Input/Actions/IA_Jump", dst)]
    assert not disk(new).exists()
    operations.append("duplicate")
    return Asset(new)


def rename(asset, target):
    assert stage == "apply" and asset.package == src and target == dst and not operations
    assert owner in objects and not disk(target).exists()
    operations.append("rename")
    asset.package = target
    if fault != "redirector":
        disk(src).rename(disk(target))
    return True


def save(asset, _dirty):
    package = asset.package
    if stage == "apply":
        assert package == (dst if operations == ["rename"] else owner)
        if fault == "failed-save":
            return False
    else:
        assert operations == ["duplicate"]
    operations.append(package)
    disk(package).parent.mkdir(exist_ok=True)
    disk(package).write_text(dst if package == owner else package)
    if stage == "apply" and package == dst and fault == "sibling-drift":
        disk("/Game/BatchOld/IMC_Default").write_text("unexpected edit")
    return True


def dependencies(package, options):
    assert package == owner
    if fault == "soft-only" and not getattr(options, "include_soft_package_references", True):
        return []
    return [dst if disk(owner).read_text() == dst else src]


def referencers(package, _options):
    assert package in (src, dst)
    if fault == "extra-owner":
        return [owner, "/Game/BatchOld/IMC_Default"]
    return [owner]


def dirty():
    return [Asset(owner)] if fault == "dirty" and stage == "conflict" else []


editor = NS(duplicate_asset=duplicate, rename_loaded_asset=rename, save_loaded_asset=save,
            does_asset_exist=lambda p: disk(p).is_file())
registry = NS(scan_paths_synchronous=lambda *_: None, get_assets_by_package_name=lookup, get_referencers=referencers,
              get_dependencies=dependencies)
sys.modules["unreal"] = NS(
    Paths=NS(project_dir=lambda: str(root), convert_relative_path_to_full=str,
             get_project_file_path=lambda: project),
    EditorAssetSubsystem=object, get_editor_subsystem=lambda _: editor,
    AssetRegistryHelpers=NS(get_asset_registry=lambda: registry),
    AssetRegistryDependencyOptions=NS,
    EditorLoadingAndSavingUtils=NS(get_dirty_content_packages=dirty),
    log=print,
)
if fault == "missing-ticket":
    os.environ.pop("ECU_RENAME_TICKET", None)
if fault in ("project-alias", "wrong-project"):
    # Provide a matching digest so this tests project identity independently of request integrity.
    request = root / "request.json"
    data = json.loads(request.read_bytes())
    folder = root / "Content"
    if fault == "project-alias":
        folder = folder / ".."
    data["project"] = str(folder / "RenameLab.uproject")
    payload = json.dumps(data).encode()
    request.write_bytes(payload)
    os.environ["ECU_RENAME_REQUEST"] = hashlib.sha256(payload).hexdigest()
if fault == "changed-request" and stage == "apply":
    request = root / "request.json"
    data = json.loads(request.read_text())
    disk("/Game/BatchOld/IMC_Default").write_bytes(b"changed")
    data["expected"]["/Game/BatchOld/IMC_Default"] = hashlib.sha256(b"changed").hexdigest()
    request.write_text(json.dumps(data))
runpy.run_path(str(script), run_name="__main__")
result = root / "result.json"
if fault in ("conflict-write", "conflict-attempt") and stage == "conflict":
    data = json.loads(result.read_text())
    data["writes" if fault == "conflict-write" else "attempts"].append({"operation": "save", "package": dst})
    result.write_text(json.dumps(data))
if stage == "apply":
    assert operations == ["rename", dst, owner]
if stage in ("preview", "conflict", "reload", "restore"):
    assert operations == []
log.write_text("Engine Version: 5.9.0-61469031\nPython script executed successfully\n"
               "Success - 0 error(s), 0 warning(s)\n"
               + ("Ensure condition failed" if fault == "bad-log" and stage == "conflict" else ""))

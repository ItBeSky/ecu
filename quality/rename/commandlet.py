"""One isolated UE 5.9 commandlet phase. Only run through run.mjs."""
import hashlib
import json
import os
from pathlib import Path
import re
import unreal as ue


def require(condition, reason):
    if not condition:
        raise RuntimeError(reason)


def absolute(path):
    return Path(ue.Paths.convert_relative_path_to_full(path)).resolve()


root = absolute(ue.Paths.project_dir())
project = root / "RenameLab.uproject"
require(re.fullmatch(r"ecu-v6-[a-zA-Z0-9]{6}", root.parent.name) and project.is_file()
        and absolute(ue.Paths.get_project_file_path()) == project, "Wrong fixture project")
payload = (root / "request.json").read_bytes()
require(hashlib.sha256(payload).hexdigest() == os.getenv("ECU_RENAME_REQUEST"), "Changed fixture request")
request = json.loads(payload)
stage = request["stage"]
ticket = os.getenv("ECU_RENAME_TICKET")
require(ticket, "Missing fixture ticket")
requested_project = Path(request["project"])
require(ticket == request["ticket"] and requested_project.is_absolute() and requested_project.resolve() == project
        and stage == root.name and not (root / "result.json").exists(), "Invalid fixture request")
content = root / "Content"
source = "/Game/Input/Actions/IA_MouseLook"
destination = source + "_V6"
owner = "/Game/Input/IMC_MouseLook"
sibling = "/Game/BatchOld/IMC_Default"
rename = {"operation": "rename", "from": source, "to": destination}
result = {"session": ticket, "stage": stage, "writes": [], "attempts": []}
editor = ue.get_editor_subsystem(ue.EditorAssetSubsystem)
registry = ue.AssetRegistryHelpers.get_asset_registry()
registry.scan_paths_synchronous(["/Game/Input", "/Game/BatchOld"], True)


def inventory():
    files = {}
    for file in content.rglob("*"):
        require(not file.is_symlink() and content in file.resolve().parents, "Unsafe fixture path")
        if not file.is_dir():
            require(file.suffix == ".uasset", "Unexpected content file")
            package = "/Game/" + file.relative_to(content).with_suffix("").as_posix()
            files[package] = hashlib.sha256(file.read_bytes()).hexdigest()
    return files


def dirty():
    return sorted(p.get_path_name() for p in ue.EditorLoadingAndSavingUtils.get_dirty_content_packages()
                  if p.get_path_name().startswith("/Game/"))


def preflight():
    require(not dirty(), "Dirty fixture")
    current = inventory()
    require(current == request["expected"], "Inventory changed before operation")
    return current


def exists(package):
    return (package in inventory() or bool(registry.get_assets_by_package_name(package, True))
            or editor.does_asset_exist(package))


def object_path(package):
    return package + "." + package.split("/")[-1]


def load(package, expected_class):
    rows = registry.get_assets_by_package_name(package, True) or []
    require(len(rows) == 1 and not rows[0].is_redirector(), "Missing, ambiguous or redirector: " + package)
    info = rows[0]
    kind = info.asset_class_path
    require(str(kind.package_name) == "/Script/EnhancedInput" and str(kind.asset_name) == expected_class,
            "Unexpected class: " + package)
    require(str(info.package_name) == package and str(info.asset_name) == package.split("/")[-1],
            "Package identity mismatch")
    asset = info.get_asset()
    require(asset and asset.get_path_name() == object_path(package), "Unexpected asset path")
    return asset


def mappings(context):
    return [[row.action.get_path_name(), str(row.key.get_editor_property("key_name"))]
            for row in context.default_key_mappings.mappings]


def inspect(action):
    asset = load(action, "InputAction")
    context = load(owner, "InputMappingContext")
    options = ue.AssetRegistryDependencyOptions(include_hard_package_references=True,
                                                include_soft_package_references=False)
    deps = sorted(str(dep) for dep in registry.get_dependencies(owner, options) if str(dep).startswith("/Game/"))
    pairs = mappings(context)
    require(deps == [action] and pairs == [[object_path(action), "Mouse2D"]], "Unexpected context binding")
    all_packages = ue.AssetRegistryDependencyOptions(include_hard_package_references=True,
                                                    include_soft_package_references=True)
    refs = sorted(str(ref) for ref in registry.get_referencers(action, all_packages) if str(ref).startswith("/Game/"))
    require(refs == [owner], "Unexpected action referencer")
    result["referencers"] = refs
    result["asset"] = {"object": asset.get_path_name(), "type": "InputAction"}
    result["context"] = {"package": owner, "type": "InputMappingContext",
                         "hardReferences": deps, "mappings": pairs}
    return asset, context


def preview():
    old, new = exists(source), exists(destination)
    require(old or new, "Missing both paths")
    asset, context = inspect(source if old else destination)
    preflight()
    if old and new:
        return "blocked", asset, context
    if new:
        require(stage == "reload", "No verified save for this destination")
        return "complete", asset, context
    return "pending", asset, context


def save(asset, package):
    require(asset and asset.get_path_name() == object_path(package), "Unexpected save target")
    event = {"operation": "save", "package": package}
    result["attempts"].append(event)
    require(editor.save_loaded_asset(asset, False), "Save failed: " + package)
    result["writes"].append(event)
    require(package in inventory(), "Missing saved package")


def before_save(allowed_dirty):
    require(set(dirty()) <= allowed_dirty, "Unexpected dirty package")
    require(not exists(source), "Unexpected old path or redirector")
    protected = {pkg: digest for pkg, digest in result["before"].items() if pkg not in (source, owner)}
    current = {pkg: digest for pkg, digest in inventory().items() if pkg not in (destination, owner)}
    require(protected == current, "Unexpected package change before save")


def execute():
    preflight()
    if stage in ("seed", "occupy"):
        origin, target = (("/Game/Input/IMC_Default", sibling) if stage == "seed"
                          else ("/Game/Input/Actions/IA_Jump", destination))
        require(request["save"] is True and not exists(target), "Invalid setup")
        result["attempts"].append({"operation": "duplicate", "from": origin, "to": target})
        save(editor.duplicate_asset(origin, target), target)
        return

    require(stage in ("preview", "conflict", "apply", "reload", "restore"), "Unknown stage")
    state, action, context = preview()
    if stage == "conflict":
        require(state == "blocked", "Conflict was not detected")
        result["status"] = state
        return
    if stage == "reload":
        require(state == "complete", "Unexpected old path after reload")
        result["oldPath"] = {"status": "absent"}
        repeated, _, _ = preview()
        result["repeat"] = {"stage": "repeat", "request": rename, "files": inventory(), "dirty": dirty(),
                            "pending": [] if repeated == "complete" else [rename], "writes": result["writes"]}
        return

    require(state == "pending", "Destination conflict")
    if stage == "preview":
        result["pending"] = [rename]
    elif stage == "restore":
        result["destination"] = {"status": "absent"}
    else:
        require(request["save"] is True and not exists(destination), "Unapproved or occupied destination")
        result["before"] = preflight()
        result["attempts"].append(rename)
        require(editor.rename_loaded_asset(action, destination), "Rename failed")
        result["writes"].append(rename)
        require(mappings(context) == [[object_path(destination), "Mouse2D"]], "Stale binding after rename")
        before_save({destination, owner})
        save(action, destination)
        before_save({owner})
        save(context, owner)


try:
    execute()
finally:
    result["files"] = inventory()
    result["dirty"] = dirty()
    with (root / "result.json").open("x", encoding="utf-8") as output:
        json.dump(result, output, indent=2)

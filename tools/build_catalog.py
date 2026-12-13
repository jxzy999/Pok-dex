"""Build the static guide from the original Chinese index and pinned PokéAPI data.

Run python3 tools/build_catalog.py [--art] [--csv-dir PATH].
No network calls are made by the deployed frontend for data or artwork.
"""
import argparse
import csv
import io
import json
import re
import subprocess
import time
import unicodedata
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
DATA_REV = "5787c890a4d0650e4c624bf1d17e5e7286b4500c"
ART_REV = "d7b009d97244ac1454f6ef44ed808ad5b9f8edab"

# Gaps in the pinned official-artwork tree. Never synthesize an alternate palette.
NO_ART = {10264, 10266, 10268, 10270}
NO_SHINY = NO_ART | {10158, 10159, 10277, 10309, 10318, 10322, 10323}
EXTRA_LABELS = {
    "gmax": "超极巨化", "totem": "霸主", "starter": "搭档", "rock-star": "摇滚巨星",
    "belle": "贵妇", "pop-star": "偶像", "phd": "博士", "libre": "面罩摔角手",
    "cosplay": "换装", "totem-alola": "阿罗拉霸主", "battle-bond": "牵绊变身",
    "totem-disguised": "霸主 · 化形", "totem-busted": "霸主 · 现形", "own-tempo": "我行我素",
}
DISTINCT_LABELS = {
    "toxtricity-amped-gmax": "超极巨化 · 高调", "toxtricity-low-key-gmax": "超极巨化 · 低调",
    "urshifu-single-strike-gmax": "超极巨化 · 一击流", "urshifu-rapid-strike-gmax": "超极巨化 · 连击流",
    "darmanitan-galar-zen": "伽勒尔 · 达摩模式", "meowstic-male-mega": "超级超能妙喵 · 雄性",
    "meowstic-female-mega": "超级超能妙喵 · 雌性", "magearna-original-mega": "超级玛机雅娜 · 500年前",
    "tatsugiri-curly-mega": "超级米立龙 · 上弓", "tatsugiri-droopy-mega": "超级米立龙 · 下垂",
    "tatsugiri-stretchy-mega": "超级米立龙 · 平挺",
    "zygarde-10-power-construct": "10%形态 · 群聚变形", "zygarde-50-power-construct": "50%形态 · 群聚变形",
}


def download(repo, rev, path):
    url = f"https://raw.githubusercontent.com/PokeAPI/{repo}/{rev}/{path}"
    for attempt in range(3):
        try:
            with urlopen(url, timeout=30) as res:
                return res.read()
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def artwork(dest):
    if dest.is_file():
        return
    folder = "shiny/" if dest.parent.name == "shiny" else ""
    png = download("sprites", ART_REV, f"sprites/pokemon/other/official-artwork/{folder}{dest.stem}.png")
    if not png.startswith(b"\x89PNG"):
        raise ValueError(f"Missing artwork {dest.name}")
    webp = subprocess.run(["cwebp", "-quiet", "-q", "87", "-alpha_q", "90", "-o", "-", "--", "-"],
                          input=png, capture_output=True, check=True).stdout
    if webp[8:12] != b"WEBP":
        raise ValueError(f"Bad WebP {dest.name}")
    dest.write_bytes(webp)


def catalog(csv_dir):
    def rows(name):
        if csv_dir:
            contents = (csv_dir / f"{name}.csv").read_bytes()
        else:
            contents = download("pokeapi", DATA_REV, f"data/v2/csv/{name}.csv")
        return csv.DictReader(io.StringIO(contents.decode("utf-8-sig")))

    raw = (ROOT / "pokedex.html").read_text(encoding="utf8")
    names = {int(i): name.strip() for i, name in re.findall(
        r'<td>(\d+)</td>\s*<td><a [^>]+>([^<]+)</a>', raw)}
    species = {int(r["id"]): r for r in rows("pokemon_species")}
    if set(names) != set(range(1, 1026)) or not names.keys() <= species.keys():
        raise ValueError("The original 1,025-species index is incomplete")
    languages = {(int(r["pokemon_species_id"]), int(r["local_language_id"])): r
                 for r in rows("pokemon_species_names")}
    forms = defaultdict(list)
    for r in rows("pokemon"):
        forms[int(r["species_id"])].append(r)
    # pokemon_forms.id is not the artwork ID. Choose one name per pokemon.id.
    form_rows = {}
    for r in rows("pokemon_forms"):
        if r["is_default"] == "1" or r["pokemon_id"] not in form_rows:
            form_rows[r["pokemon_id"]] = r
    labels = {r["pokemon_form_id"]: unicodedata.normalize("NFKC", r["form_name"])
              for r in rows("pokemon_form_names") if r["local_language_id"] == "12"}
    form_by_name = {r["identifier"]: r for r in form_rows.values()}

    def form_label(form):
        row = form_rows[form["id"]]
        key = form["identifier"]
        if key.startswith("minior-") and key.endswith("-meteor"):
            core = form_by_name[key.removesuffix("-meteor")]
            return "流星 · " + labels[core["id"]].removesuffix("核心")
        return (DISTINCT_LABELS.get(key) or labels.get(row["id"]) or
                EXTRA_LABELS.get(row["form_identifier"]) or "标准形态")

    abilities = {}
    for r in rows("ability_names"):
        if r["local_language_id"] == "12":
            abilities[r["ability_id"]] = r["name"]
        elif r["local_language_id"] == "9":
            abilities.setdefault(r["ability_id"], r["name"])
    traits = defaultdict(list)
    hidden = {}
    for r in rows("pokemon_abilities"):
        idx = int(r["pokemon_id"])
        if r["is_hidden"] == "1":
            hidden[idx] = abilities[r["ability_id"]]
        else:
            traits[idx].append(abilities[r["ability_id"]])
    types, stats = defaultdict(dict), defaultdict(dict)
    for r in rows("pokemon_types"):
        types[int(r["pokemon_id"])][int(r["slot"])] = int(r["type_id"])
    for r in rows("pokemon_stats"):
        stats[int(r["pokemon_id"])][int(r["stat_id"])] = int(r["base_stat"])

    def attributes(form):
        fid = int(form["id"])
        type_ids = [types[fid][j] for j in sorted(types[fid])]
        if not 1 <= len(type_ids) <= 2 or any(t not in range(1, 19) for t in type_ids):
            raise ValueError(f"Invalid type data for {fid}")
        data = dict(types=type_ids, height=int(form["height"]), weight=int(form["weight"]),
                    traits=traits[fid], stats=[stats[fid][j] for j in range(1, 7)])
        if hidden.get(fid):
            data["hidden"] = hidden[fid]
        return data

    result, variants = [], {}
    for i, name in sorted(names.items()):
        s = species[i]
        default, = (f for f in forms[i] if f["is_default"] == "1")
        if int(default["id"]) != i:
            raise ValueError(f"Default artwork ID mismatch for {i}")
        parent = int(s["evolves_from_species_id"] or "0")
        if parent and parent not in species:
            raise ValueError(f"Invalid evolution parent for {i}")
        info = attributes(default)
        record = dict(id=i, name=name, en=languages[i, 9]["name"],
                      genus=languages[i, 12]["genus"], gen=int(s["generation_id"]),
                      types=info.pop("types"), parent=parent, **info)
        if name != languages[i, 12]["name"]:
            record["alias"] = languages[i, 12]["name"]
        result.append(record)
        if len(forms[i]) > 1:
            group = [dict(id=i, label=form_label(default))]
            for form in forms[i]:
                if form is default:
                    continue
                fid = int(form["id"])
                item = dict(id=fid, label=form_label(form), **attributes(form))
                if form["identifier"].endswith("-gmax"):
                    item["gmax"] = True
                if fid in NO_ART:
                    item["noArt"] = True
                if fid in NO_SHINY:
                    item["noShiny"] = True
                group.append(item)
            if len({f["label"] for f in group}) != len(group):
                raise ValueError(f"Ambiguous labels for {i}")
            variants[i] = group
    for row in result:
        seen = set()
        at = row["id"]
        while at:
            if at in seen:
                raise ValueError(f"Evolution cycle at {at}")
            seen.add(at)
            at = result[at - 1]["parent"]
    return result, variants


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--csv-dir", type=Path)
    cli.add_argument("--art", action="store_true", help="Fetch missing WebP assets with cwebp")
    opts = cli.parse_args()
    data, variants = catalog(opts.csv_dir)
    ids = {p["id"] for p in data} | {f["id"] for group in variants.values() for f in group}
    files = []
    for folder, absent in (("art", NO_ART), ("shiny", NO_SHINY)):
        (SITE / folder).mkdir(parents=True, exist_ok=True)
        files.extend(SITE / folder / f"{i}.webp" for i in sorted(ids - absent))
    if opts.art:
        with ThreadPoolExecutor(6) as executor:
            list(executor.map(artwork, files))
    missing = [p for p in files if not p.is_file()]
    if missing:
        raise ValueError(f"Missing artwork for {missing[:8]}. Use --art")
    for name, records in (("dex", data), ("forms", variants)):
        (SITE / f"{name}.json").write_text(
            json.dumps(records, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print(f"Ready: {len(data)} species, {len(variants)} with alternate forms, {len(ids)} entries, {len(files)} images")

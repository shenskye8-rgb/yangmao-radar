"""自动抓取 Epic 当前免费游戏，生成 data.js。

用法：python3 scripts/update_epic.py
原理：Epic 商店有一个公开接口，返回正在免费和即将免费的游戏。
我们只取"现在免费"（折扣价为 0）的，整理成网站用的格式，
再和手动维护的福利合并，写回 data.js。
"""
import json
import urllib.request
from pathlib import Path

API = ("https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions"
       "?locale=zh-CN&country=CN&allowCountries=CN")

# 英文名 -> 中文名对照表，遇到新游戏往这里加一行
CN_NAMES = {
    "Demonic Mahjong": "我在地府打麻将",
    "Graveyard Keeper": "守墓人",
    "Dungeon Clawler": "抓抓地牢",
    "Sea of Stars: Sunset Edition": "星之海：日落版",
    "DEATHLOOP": "死亡循环",
    "Monument Valley 3": "纪念碑谷3",
    "Alien: Isolation": "异形：隔离",
    "The Survivalists": "岛屿生存者",
    "Another Crab's Treasure": "蟹蟹寻宝奇遇",
}

# 手动维护的福利（AI、软件、Steam 等没有统一接口的）放在 manual.json，
# 每晚羊毛巡检发现新福利就往里加，过期条目网站会自动隐藏。
MANUAL_FILE = Path(__file__).resolve().parent.parent / "manual.json"


def fetch_epic_free():
    req = urllib.request.Request(API, headers={"User-Agent": "yangmao-radar"})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.load(r)
    deals = []
    for e in data["data"]["Catalog"]["searchStore"]["elements"]:
        promos = (e.get("promotions") or {}).get("promotionalOffers") or []
        for group in promos:
            for offer in group.get("promotionalOffers", []):
                if offer["discountSetting"]["discountPercentage"] != 0:
                    continue
                slug = e.get("productSlug") or ""
                if not slug or slug == "[]":
                    continue
                title = e["title"]
                cn = CN_NAMES.get(title)
                image = next((i["url"] for i in e.get("keyImages", [])
                              if i.get("type") == "OfferImageWide"), "")
                deals.append({
                    "title": f"《{cn}》免费入库" if cn else f"{title} 免费入库",
                    "category": "游戏",
                    "source": "Epic",
                    "description": "Epic 限时免费，领取后永久保留。" + (f"英文名 {title}。" if cn else ""),
                    "deadline": offer["endDate"].replace(".000Z", "+00:00"),
                    "url": f"https://store.epicgames.com/p/{slug}",
                    "image": image,
                })
    return deals


def main():
    epic = fetch_epic_free()
    manual = json.loads(MANUAL_FILE.read_text(encoding="utf-8"))
    deals = epic + manual
    out = Path(__file__).resolve().parent.parent / "data.js"
    out.write_text(
        "// 本文件由 scripts/update_epic.py 自动生成，不要手动改。\n"
        "const DEALS = " + json.dumps(deals, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Epic 免费 {len(epic)} 条，手动 {len(manual)} 条，已写入 {out}")


if __name__ == "__main__":
    main()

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
}

# 手动维护的福利（Steam、AI、软件等），自动抓取不会覆盖它们
MANUAL = [
    {"title": "降世神通格斗游戏 Tagah 角色包", "category": "游戏", "source": "Steam",
     "description": "DLC 免费领取，需要先有游戏本体，没有本体可以跳过。",
     "deadline": "2026-12-29T01:00:00+08:00",
     "url": "https://store.steampowered.com/app/5557680/Avatar_Legends_The_Fighting_Game_Tagah_Character_Pack"},
    {"title": "《节日快车》免费入库", "category": "游戏", "source": "Steam",
     "description": "原价 6.99 美元，领取后永久保留。",
     "deadline": "2027-01-05T02:00:00+08:00",
     "url": "https://store.steampowered.com/app/222621/The_Holiday_Express/"},
]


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
                deals.append({
                    "title": f"《{cn}》免费入库" if cn else f"{title} 免费入库",
                    "category": "游戏",
                    "source": "Epic",
                    "description": "Epic 限时免费，领取后永久保留。" + (f"英文名 {title}。" if cn else ""),
                    "deadline": offer["endDate"].replace(".000Z", "+00:00"),
                    "url": f"https://store.epicgames.com/p/{slug}",
                })
    return deals


def main():
    epic = fetch_epic_free()
    deals = epic + MANUAL
    out = Path(__file__).resolve().parent.parent / "data.js"
    out.write_text(
        "// 本文件由 scripts/update_epic.py 自动生成，不要手动改。\n"
        "const DEALS = " + json.dumps(deals, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Epic 免费 {len(epic)} 条，手动 {len(MANUAL)} 条，已写入 {out}")


if __name__ == "__main__":
    main()

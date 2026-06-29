import httpx
from typing import Optional
from app.core.config import settings

VT = "https://www.virustotal.com/api/v3"

async def lookup_hash(file_hash: str) -> Optional[dict]:
    if not settings.VIRUSTOTAL_API_KEY: return None
    headers = {"x-apikey": settings.VIRUSTOTAL_API_KEY}
    async with httpx.AsyncClient(timeout=20.0) as c:
        try:
            r = await c.get(f"{VT}/files/{file_hash}", headers=headers)
            if r.status_code != 200: return None
            attrs = r.json().get("data",{}).get("attributes",{})
            stats = attrs.get("last_analysis_stats",{})
            results = attrs.get("last_analysis_results",{})
            mal = stats.get("malicious",0); sus = stats.get("suspicious",0)
            pos = mal+sus; tot = sum(stats.values()) or 0
            engines = [{"engine":k,"category":v.get("category",""),"result":v.get("result","")}
                       for k,v in results.items() if v.get("category") in ("malicious","suspicious") and v.get("result")]
            engines.sort(key=lambda x:0 if x["category"]=="malicious" else 1)
            sbs = [{"sandbox":k,"category":v.get("category",""),"malware_names":v.get("malware_names",[])[:3]}
                   for k,v in attrs.get("sandbox_verdicts",{}).items()]
            return {"positives":pos,"total":tot,"malicious":mal,"suspicious":sus,
                    "undetected":stats.get("undetected",0),"harmless":stats.get("harmless",0),
                    "permalink":f"https://www.virustotal.com/gui/file/{file_hash}",
                    "flagged_engines":engines[:20],"known_names":attrs.get("names",[])[:5],
                    "tags":attrs.get("tags",[])[:8],"sandbox_verdicts":sbs[:5],
                    "first_seen":attrs.get("first_submission_date"),"last_seen":attrs.get("last_submission_date"),
                    "times_submitted":attrs.get("times_submitted",0)}
        except Exception: return None

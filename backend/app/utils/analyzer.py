import hashlib
import math
import re
import logging
import tempfile
from typing import List, Dict
from app.ml.feature_builder import extract_features
from app.ml.predictor import predict as ml_predict

logger = logging.getLogger(__name__)

# =====================================================
# File Type Detection
# =====================================================

MAGIC_TYPES = [
    (b"MZ", "PE (Windows Executable)"),
    (b"\x7fELF", "ELF (Linux Executable)"),
    (b"\xfe\xed\xfa\xce", "Mach-O 32-bit"),
    (b"\xfe\xed\xfa\xcf", "Mach-O 64-bit"),
    (b"PK\x03\x04", "ZIP Archive"),
    (b"%PDF", "PDF Document"),
    (b"Rar!", "RAR Archive"),
    (b"\x1f\x8b", "GZIP Archive"),
    (b"\xd0\xcf\x11\xe0", "MS Office"),
    (b"7z\xbc\xaf", "7-Zip"),
]

SUSPICIOUS_APIS = [
    "CreateRemoteThread", "VirtualAllocEx", "WriteProcessMemory", "NtUnmapViewOfSection",
    "SetWindowsHookEx", "GetAsyncKeyState", "RegSetValueEx", "ShellExecute", "WinExec",
    "CreateProcess", "URLDownloadToFile", "InternetOpenUrl", "WSAStartup", "socket", "connect",
    "IsDebuggerPresent", "CheckRemoteDebuggerPresent", "AdjustTokenPrivileges", "RtlCreateUserThread"
]

PATTERNS = [
    (r"cmd\.exe", "cmd.exe reference"),
    (r"powershell", "PowerShell reference"),
    (r"\.onion", "Tor .onion domain"),
    (r"base64_decode|atob", "Base64 decode"),
    (r"eval\s*\(", "Dynamic eval"),
    (r"HKEY_LOCAL_MACHINE.*\\Run", "Registry autorun"),
    (r"https?://[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}", "Direct IP URL"),
    (r"mimikatz", "Mimikatz tool"),
    (r"meterpreter", "Metasploit payload"),
    (r"invoke-expression|iex\s", "PS IEX execution"),
    (r"-enc[oded]?\s+[A-Za-z0-9+/]{20,}", "Encoded PS command"),
    (r"\\Temp\\.*\.(exe|dll|bat|ps1)", "Temp dir drop"),
    (r"schtasks", "Scheduled task"),
]

# =====================================================
# Helper Functions
# =====================================================

def _entropy(data: bytes) -> float:
    """Calculate Shannon entropy."""
    if not data:
        return 0.0
    freq = [0] * 256
    for b in data:
        freq[b] += 1
    n = len(data)
    return -sum((c / n) * math.log2(c / n) for c in freq if c)


def _filetype(data: bytes) -> str:
    """Detect file type from magic bytes."""
    for magic, label in MAGIC_TYPES:
        if data[: len(magic)] == magic:
            return label
    return "Unknown Binary"


def _strings(data: bytes, min_len: int = 5) -> List[str]:
    """Extract ASCII strings from binary."""
    pattern = rb"[\x20-\x7e]{" + str(min_len).encode() + rb",}"
    return [m.group().decode("ascii", "ignore") for m in re.finditer(pattern, data)]


def _heuristic_score(data: bytes, strings: List[str]) -> tuple:
    """
    Calculate heuristic-based threat score (0-100).
    Returns (score, indicators, entropy)
    """
    blob = " ".join(strings)
    indicators: List[str] = []
    score = 0.0

    # Entropy analysis
    ent = _entropy(data)
    if ent >= 7.5:
        indicators.append(f"Extreme entropy ({ent:.2f} bits/byte) — encrypted/packed")
        score += 25
    elif ent >= 7.0:
        indicators.append(f"Very high entropy ({ent:.2f} bits/byte) — probable packer")
        score += 15
    elif ent >= 6.5:
        indicators.append(f"Elevated entropy ({ent:.2f} bits/byte) — possible obfuscation")
        score += 8

    # API analysis
    found_apis = [a for a in SUSPICIOUS_APIS if a.lower() in blob.lower()]
    if found_apis:
        indicators.append(f"Suspicious APIs detected: {', '.join(found_apis[:4])}")
        score += min(len(found_apis) * 6, 30)

    # Pattern matching
    matched = 0
    for pat, desc in PATTERNS:
        if re.search(pat, blob, re.IGNORECASE):
            indicators.append(f"Suspicious pattern: {desc}")
            score += 6
            matched += 1
            if matched >= 4:
                break

    score = min(score, 100.0)
    return round(score, 1), indicators, ent


# =====================================================
# Main Analysis Function
# =====================================================

def analyze_file(data: bytes, filename: str) -> dict:
    """
    Comprehensive malware analysis combining heuristics + ML.
    
    Returns dict with threat_score (0-100), indicators, summary, etc.
    """
    
    # Basic hashing
    md5 = hashlib.md5(data).hexdigest()
    sha256 = hashlib.sha256(data).hexdigest()
    ftype = _filetype(data)
    strings = _strings(data)

    # Get heuristic score
    heuristic_score, indicators, entropy = _heuristic_score(data, strings)

    # =====================================================
    # ML Prediction (if model available)
    # =====================================================
    
    ml_result = None
    ml_score = None
    
    try:
        # Write to temp file for feature extraction
        with tempfile.NamedTemporaryFile(suffix=".bin", delete=False) as tmp:
            tmp.write(data)
            tmp_path = tmp.name

        # Extract features
        features = extract_features(tmp_path)

        # Get ML prediction
        ml_result = ml_predict(features)
        
        if ml_result:
            ml_score = ml_result["ml_score"]
            logger.info(f"ML Score: {ml_score}, Confidence: {ml_result['confidence']}")

    except Exception as e:
        logger.warning(f"ML prediction failed: {e}")
        ml_score = None

    # =====================================================
    # Blend Scores
    # =====================================================
    
    if ml_score is not None:
        # Weighted blend: 60% ML + 40% Heuristic
        final_score = (0.60 * ml_score) + (0.40 * heuristic_score)
        if ml_result["prediction"] == "Malware":
            # If ML says malware, boost confidence
            final_score = min(final_score + 10, 100.0)
    else:
        final_score = heuristic_score

    # =====================================================
    # Generate Summary
    # =====================================================
    
    if final_score >= 75:
        summary = f"CRITICAL THREAT: {filename} exhibits {len(indicators)} malware indicators. Entropy: {entropy:.2f}. ML Confidence: {ml_result['confidence'] if ml_result else 'N/A'}%. IMMEDIATE QUARANTINE RECOMMENDED."
    elif final_score >= 50:
        summary = f"HIGH RISK: {filename} has suspicious characteristics and should be investigated before execution. {len(indicators)} indicators detected."
    elif final_score >= 30:
        summary = f"MEDIUM RISK: {filename} contains some suspicious elements. Further analysis may be warranted. Entropy: {entropy:.2f}."
    else:
        summary = f"LOW RISK: {filename} ({ftype}) appears benign. No significant malware indicators detected. Entropy: {entropy:.2f}."

    return {
        "file_type": ftype,
        "md5": md5,
        "sha256": sha256,
        "entropy": round(entropy, 4),
        "threat_score": round(final_score, 1),
        "heuristic_score": round(heuristic_score, 1),
        "ml_score": round(ml_score, 1) if ml_score is not None else None,
        "indicators": indicators,
        "summary": summary,
        "ml_result": ml_result,
    }

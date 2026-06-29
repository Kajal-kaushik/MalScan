"""
MalScan ML Feature Extractor

Extracts 30+ features from PE files for XGBoost model prediction.
Features include: entropy, API calls, strings, sections, signing, packing, etc.
"""

import hashlib
import math
import re
from typing import Dict, List
import struct

# =====================================================
# Constants
# =====================================================

SUSPICIOUS_APIS = {
    "CreateRemoteThread": 10, "VirtualAllocEx": 10, "WriteProcessMemory": 10,
    "NtUnmapViewOfSection": 9, "SetWindowsHookEx": 8, "GetAsyncKeyState": 7,
    "RegSetValueEx": 8, "ShellExecute": 6, "WinExec": 6, "CreateProcess": 5,
    "URLDownloadToFile": 9, "InternetOpenUrl": 8, "WSAStartup": 6,
    "socket": 6, "connect": 6, "IsDebuggerPresent": 7, "AdjustTokenPrivileges": 8,
    "RtlCreateUserThread": 10, "LoadLibrary": 4, "GetProcAddress": 4,
}

DANGEROUS_STRINGS = [
    r"cmd\.exe", r"powershell", r"\.bat", r"\.ps1", r"\.vbs", r"\.js",
    r"http://", r"https://", r"ftp://", r"\.onion", r"TOR",
    r"bitcoin", r"wallet", r"ransomware", r"payload", r"backdoor",
    r"meterpreter", r"metasploit", r"mimikatz", r"psexec",
]

PE_SIGNATURE = b"MZ"
COMMON_SECTIONS = {".text", ".data", ".rsrc", ".reloc", ".textbss", ".rdata"}


# =====================================================
# Feature Extraction Functions
# =====================================================

def _entropy(data: bytes) -> float:
    """Calculate Shannon entropy of data."""
    if not data:
        return 0.0
    freq = [0] * 256
    for byte in data:
        freq[byte] += 1
    n = len(data)
    entropy = -sum((c / n) * math.log2(c / n) for c in freq if c)
    return entropy


def _extract_strings(data: bytes, min_len: int = 4) -> List[str]:
    """Extract ASCII strings from binary data."""
    pattern = rb"[\x20-\x7e]{" + str(min_len).encode() + rb",}"
    return [m.group().decode("ascii", "ignore") for m in re.finditer(pattern, data)]


def _is_pe(data: bytes) -> bool:
    """Check if data is a PE (Windows executable) file."""
    return data.startswith(PE_SIGNATURE)


def _get_pe_sections(data: bytes) -> List[str]:
    """Extract PE section names."""
    try:
        if len(data) < 64:
            return []
        
        # PE header offset at 0x3C
        pe_offset = struct.unpack("<I", data[0x3C:0x40])[0]
        if pe_offset > len(data) - 20:
            return []
        
        # Number of sections at PE_offset + 0x06
        num_sections = struct.unpack("<H", data[pe_offset + 6:pe_offset + 8])[0]
        sections = []
        
        # Section headers start at PE_offset + 0xF8 (248)
        section_start = pe_offset + 0xF8
        for i in range(min(num_sections, 16)):
            offset = section_start + (i * 40)
            if offset + 8 > len(data):
                break
            section_name = data[offset:offset + 8].rstrip(b"\x00").decode("ascii", "ignore")
            if section_name:
                sections.append(section_name)
        
        return sections
    except:
        return []


def _count_suspicious_apis(data: bytes) -> tuple:
    """Count suspicious APIs in binary."""
    strings = _extract_strings(data)
    blob = " ".join(strings).lower()
    
    count = 0
    score = 0
    found_apis = []
    
    for api, weight in SUSPICIOUS_APIS.items():
        if api.lower() in blob:
            count += 1
            score += weight
            found_apis.append(api)
    
    return count, score, len(found_apis)


def _count_dangerous_strings(data: bytes) -> int:
    """Count dangerous string patterns in binary."""
    strings = _extract_strings(data)
    blob = " ".join(strings)
    
    count = 0
    for pattern in DANGEROUS_STRINGS:
        if re.search(pattern, blob, re.IGNORECASE):
            count += 1
    
    return count


def _is_packed(data: bytes) -> int:
    """Detect if binary is packed."""
    if len(data) < 4:
        return 0
    
    entropy = _entropy(data)
    if entropy > 7.2:
        return 1
    
    # Check for common packer signatures
    packers = [
        b"UPX", b"Themida", b"VMProtect", b"ASPack", b"Petite",
        b"PECompact", b"ExeShield", b"yC", b".packed"
    ]
    
    blob = data[:min(len(data), 50000)]
    for packer in packers:
        if packer in blob:
            return 1
    
    return 0


def _is_signed(data: bytes) -> int:
    """Check if binary is digitally signed."""
    # Look for Windows certificate table signature
    # This is a simplified check
    if b"Microsoft" in data or b"Microsoft Corporation" in data:
        return 1
    return 0


def extract_features(file_path: str) -> Dict[str, float]:
    """
    Extract ML features from a PE file.
    
    Parameters:
    -----------
    file_path : str
        Path to the executable file
    
    Returns:
    --------
    dict : Feature dictionary with 30+ features
    """
    
    try:
        with open(file_path, "rb") as f:
            data = f.read()
    except Exception as e:
        raise Exception(f"Failed to read file: {str(e)}")
    
    if not data:
        raise Exception("File is empty")
    
    # Basic metrics
    file_size = len(data)
    is_pe = _is_pe(data)
    
    # Entropy
    highest_entropy = _entropy(data)
    
    # Strings
    strings = _extract_strings(data)
    num_strings = len(strings)
    avg_string_len = sum(len(s) for s in strings) / max(num_strings, 1)
    
    # API analysis
    suspicious_api_count, api_risk_score, unique_apis = _count_suspicious_apis(data)
    
    # String analysis
    suspicious_string_count = _count_dangerous_strings(data)
    
    # Packing & signing
    packed = _is_packed(data)
    signed = _is_signed(data)
    
    # PE-specific
    sections = _get_pe_sections(data)
    num_sections = len(sections)
    suspicious_sections = len([s for s in sections if s not in COMMON_SECTIONS])
    
    # Hash
    md5 = hashlib.md5(data).hexdigest()
    
    # Resources (simplified)
    resource_count = 1 if b".rsrc" in data else 0
    
    # Exports (simplified)
    export_count = 1 if b"GetProcAddress" in data else 0
    
    # Imports (simplified)
    import_count = data.count(b"import")
    
    # Features dictionary
    features = {
        # Size & entropy
        "file_size": float(file_size),
        "highest_entropy": float(highest_entropy),
        
        # Strings
        "num_strings": float(num_strings),
        "avg_string_len": float(avg_string_len),
        "suspicious_string_count": float(suspicious_string_count),
        
        # API calls
        "suspicious_api_count": float(suspicious_api_count),
        "api_risk_score": float(api_risk_score),
        "unique_apis": float(unique_apis),
        
        # Binary properties
        "packed": float(packed),
        "signed": float(signed),
        "is_pe": float(is_pe),
        
        # Sections
        "num_sections": float(num_sections),
        "suspicious_sections": float(suspicious_sections),
        
        # Resources
        "resource_count": float(resource_count),
        "export_count": float(export_count),
        "import_count": float(min(import_count, 100)),  # Cap at 100
        
        # Derived features
        "entropy_to_size_ratio": float(highest_entropy / max(math.log2(file_size), 1)),
        "api_to_string_ratio": float(suspicious_api_count / max(num_strings, 1)),
        "dangerous_to_safe_ratio": float(suspicious_string_count / max(num_strings - suspicious_string_count, 1)),
    }
    
    # Fill missing features with 0
    # (in case trained model expects more features)
    for i in range(30):
        key = f"feature_{i}"
        if key not in features:
            features[key] = 0.0
    
    return features


# =====================================================
# Test
# =====================================================

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python feature_builder.py <file_path>")
        sys.exit(1)
    
    file_path = sys.argv[1]
    print(f"Extracting features from: {file_path}")
    
    try:
        features = extract_features(file_path)
        print("\nExtracted Features:")
        for k, v in sorted(features.items()):
            print(f"  {k}: {v}")
    except Exception as e:
        print(f"Error: {e}")

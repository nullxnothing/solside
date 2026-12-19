"""Optional offline cross-check using the local QR encoder and independent OpenCV reader."""
import re
import sys

import cv2
import numpy as np
import qrcode

payload = sys.stdin.read().strip()
if not re.fullmatch(r"demo:[a-z][a-z0-9-]{0,31}", payload):
    raise ValueError("Expected the non-routable fixture address")
pixels = np.asarray(qrcode.make(payload).convert("L"))
decoded, corners, _ = cv2.QRCodeDetector().detectAndDecode(pixels)
if corners is None or payload != decoded:
    raise ValueError("QR payload differs from displayed fixture address")
print("Synthetic deposit label and decoded QR agree")

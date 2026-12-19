"""Measure the local Vicewire home tour. Read-only video in, display coordinates out."""
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np

PRIVATE = Path(__file__).resolve().parents[1] / ".local" / "phone"
VIDEO = PRIVATE / "drive.mp4"
DIGEST = "9d29bc67d863ae0d8183dfba8f3f11cb8b4f22685eabc96e7840831f919e3b33"
ANCHOR = 310
START, END = 80, 520
# Measured glass edges at 15.5 seconds on a 1904 x 1040 recording.
CORNERS = np.float32([[1072, 234], [1462, 212], [1490, 901], [1079, 889]])
ORIGIN = np.float32([980, 112])


def frame_gray(clip):
    ok, frame = clip.read()
    if not ok:
        raise ValueError("Incomplete clip")
    return cv2.cvtColor(frame[112:992, 980:1560], cv2.COLOR_BGR2GRAY)


def measure():
    with VIDEO.open("rb") as source:
        if hashlib.file_digest(source, "sha256").hexdigest() != DIGEST:
            raise ValueError("Wrong capture. Measure a new anchor before using this clip.")
    cv2.setNumThreads(2)
    clip = cv2.VideoCapture(str(VIDEO))
    clip.set(cv2.CAP_PROP_POS_FRAMES, ANCHOR)
    anchor = frame_gray(clip)
    mask = np.zeros_like(anchor)
    cv2.fillConvexPoly(mask, (CORNERS-ORIGIN).astype("int32"), 255)
    features = cv2.goodFeaturesToTrack(anchor, 300, 0.006, 7, mask=mask)
    track, errors, counts = [], [], []
    clip.set(cv2.CAP_PROP_POS_FRAMES, START)
    for frame in range(START, END + 1):
        gray = frame_gray(clip)
        # Always match the same reference. No accumulated drift on loops or seeking.
        dst, status, err = cv2.calcOpticalFlowPyrLK(anchor, gray, features, None, winSize=(25, 25))
        valid = (status.ravel() == 1) & (err.ravel() < 13)
        a, b = features[valid], dst[valid]
        H, inliers = cv2.findHomography(a, b, cv2.RANSAC, 1.6)
        if H is None or inliers.sum() < 70:
            raise ValueError(f"Insufficient tracking evidence at frame {frame}")
        fit = cv2.perspectiveTransform(a, H)
        residuals = np.linalg.norm(fit - b, axis=2)[inliers.astype(bool)]
        errors.append(float(np.median(residuals)))
        counts.append(int(inliers.sum()))
        quad = cv2.perspectiveTransform((CORNERS-ORIGIN)[None], H)[0] + ORIGIN
        if not cv2.isContourConvex(quad) or np.max(np.abs(quad - CORNERS)) > 95:
            raise ValueError(f"Unexpected perspective at frame {frame}")
        track.append(np.round(quad.astype(float), 2).tolist())
        if frame % 100 == 0:
            print(f"Measured through frame {frame}", flush=True)
    clip.release()
    data = dict(digest=DIGEST, start=START, anchor=ANCHOR, fps=20, frames=track)
    (PRIVATE / "track.json").write_text(json.dumps(data,separators=(",",":")),encoding="utf8")
    print(f"{len(track)} frames, minimum {min(counts)} inliers, "
          f"worst median landmark residual {max(errors):.2f}px")


if __name__ == "__main__":
    measure()

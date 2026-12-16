#!/usr/bin/env python3
"""
Прозрачные углы у экранов, снятых вместе с чёрной рамкой телефона.
Запуск: python3 scripts/clean-corners.py public/screens/oz-07.webp [ещё файлы…]  (без аргументов — все экраны)
Угол считается рамкой, только если тёмная область от угла похожа на дугу (до ~170 px, заполнение 12–45%).
Тёмные интерфейсы под это не подпадают и остаются как есть.
"""
import sys, glob
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

WIN, THR = 170, 70

def region(dark, x0, y0):
    h, w = dark.shape
    if not dark[y0, x0]:
        return None
    reg, q, seen = [], deque([(x0, y0)]), {(x0, y0)}
    while q:
        x, y = q.popleft(); reg.append((x, y))
        for nx, ny in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and dark[ny, nx] and abs(nx-x0) < WIN and abs(ny-y0) < WIN:
                seen.add((nx, ny)); q.append((nx, ny))
    ex = max(abs(x-x0) for x, _ in reg) + 1
    ey = max(abs(y-y0) for _, y in reg) + 1
    if ex >= WIN-3 or ey >= WIN-3 or ex < 8 or ey < 8:
        return None
    return reg if 0.12 < len(reg)/(ex*ey) < 0.45 else None

def clean(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    dark = a[..., :3].max(axis=2) <= THR
    h, w = dark.shape
    mask = np.zeros((h, w), np.uint8)
    for x0, y0 in [(0, 0), (w-1, 0), (0, h-1), (w-1, h-1)]:
        reg = region(dark, x0, y0)
        if reg:
            for x, y in reg: mask[y, x] = 255
    if not mask.any():
        return False
    # тёмные остатки рамки вдоль краёв (до 6 px) у экрана, у которого рамка нашлась в углах
    edge = np.zeros((h, w), bool)
    edge[:6, :] = edge[-6:, :] = True; edge[:, :6] = edge[:, -6:] = True
    mask[(a[..., :3].max(axis=2) <= 130) & edge] = 255
    edge3 = np.zeros((h, w), bool)
    edge3[:3, :] = edge3[-3:, :] = True; edge3[:, :3] = edge3[:, -3:] = True
    mask[(a[..., :3].max(axis=2) <= 215) & edge3] = 255   # серые полутона на самой кромке
    m = Image.fromarray(mask).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
    alpha = 255 - np.asarray(m)
    out = a.copy(); out[..., 3] = np.minimum(out[..., 3], alpha)
    Image.fromarray(out).save(path, 'WEBP', quality=90, method=6)
    return True

if __name__ == '__main__':
    files = sys.argv[1:] or sorted(glob.glob('public/screens/*.webp'))
    for f in files:
        if clean(f): print('углы очищены:', f)

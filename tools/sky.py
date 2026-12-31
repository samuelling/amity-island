"""The sky over the roof, out of a photograph of one: python3 tools/sky.py kloofendal_48d_partly_cloudy_puresky_1k.hdr assets/sky.jpg

The photograph is Poly Haven's (CC0): https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky
It comes out as the upper half of a ball seen from below, straight up in the middle and the horizon as a circle of radius one, turned so that the sun
lies along +x. The square root of a quarter of the brightness is kept, where 1 is .348 in the photograph's own units: the thin white veils between the
clouds, about two and a half times its deepest blue. What is brighter than 4 is cut off, the sun among it, which the page draws itself. skyPic() in
src/glsl.js reads it."""
import sys, numpy as np, cv2
N = 512
im = cv2.imread(sys.argv[1], cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR)[..., ::-1].astype(np.float32); H, W = im.shape[:2]
lum = im @ np.array([.2126, .7152, .0722], np.float32); sun = np.unravel_index(np.argmax(cv2.GaussianBlur(lum, (0, 0), 3)), lum.shape); az0 = (sun[1] + .5) / W * 2 * np.pi
y, x = np.mgrid[0:N, 0:N].astype(np.float32); qx, qz = (x + .5) / N * 2 - 1, (y + .5) / N * 2 - 1; r2 = qx ** 2 + qz ** 2; k = np.minimum(1, .995 / np.sqrt(np.maximum(r2, 1e-9))); qx, qz = qx * k, qz * k; r2 = qx ** 2 + qz ** 2
dy = (1 - r2) / (1 + r2); el = np.arcsin(np.clip(dy, 0, 1)); az = np.arctan2(qz, qx) + az0
u = (az / (2 * np.pi) * W - .5) % W; v = (np.pi / 2 - el) / np.pi * H - .5
c = cv2.remap(np.concatenate([im, im[:, :2]], 1), u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR)
c /= .348
cv2.imwrite(sys.argv[2], (np.sqrt(np.clip(c / 4, 0, 1)) * 255 + .5).astype(np.uint8)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 86]); print('sun at', np.degrees(az0).round(1), 'degrees, middle', np.median(c, (0, 1)).round(2))

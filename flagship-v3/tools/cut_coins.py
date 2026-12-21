"""Lucky Fool's own painted coins as sprites (original pixels, elliptical mattes refined by GrabCut)."""
import cv2, numpy as np, os
H = os.path.dirname(os.path.abspath(__file__)); im = cv2.imread(H + '/../../asset-pack/sumi/avatars/cards/starter-lucky-fool.webp')[..., :3]; k = 1536 / 1152
C = [(708, 1298, 74, 92, 18), (1028, 774, 57, 61, 0), (283, 946, 38, 60, -28), (467, 279, 86, 44, 28), (124, 781, 70, 46, -35), (203, 630, 78, 34, 48)]
for i, (x, y, a, b, r) in enumerate(C):
    x, y, a, b = [v * k for v in (x, y, a, b)]; R = int(max(a, b) * 1.25); x0, y0 = int(x) - R, int(y) - R
    crop = cv2.copyMakeBorder(im, 200, 200, 200, 200, cv2.BORDER_REFLECT)[y0 + 200:y0 + 200 + 2 * R, x0 + 200:x0 + 200 + 2 * R].copy()
    m = np.full(crop.shape[:2], cv2.GC_BGD, np.uint8); c = (R, R)
    cv2.ellipse(m, c, (int(a * 1.09), int(b * 1.09)), r, 0, 360, cv2.GC_PR_BGD, -1); cv2.ellipse(m, c, (int(a), int(b)), r, 0, 360, cv2.GC_PR_FGD, -1); cv2.ellipse(m, c, (int(a * .82), int(b * .82)), r, 0, 360, cv2.GC_FGD, -1)
    cv2.grabCut(crop, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    al = np.uint8((m == 1) | (m == 3)) * 255; cs, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); hull = cv2.convexHull(max(cs, key=cv2.contourArea))
    al[:] = 0; cv2.fillPoly(al, [hull], 255); al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3))), (0, 0), 1.2)
    cv2.imwrite(H + f'/../assets/night/coin-{i}.png', np.dstack([crop, al]))

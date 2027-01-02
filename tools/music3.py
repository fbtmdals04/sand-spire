"""3장 음악 만들기: python3 tools/music3.py 나갈파일.wav
   모두 계산으로 만든 소리(녹음이나 남의 곡을 쓰지 않는다). 140 박자, 32마디, 54.857초마다 이어서 돈다.
   울림을 '빙 도는' 방식으로 섞어서 끝과 처음이 저절로 이어진다.
   wav 를 mp3 로: ffmpeg -i 나갈파일.wav -c:a libmp3lame -b:a 112k data/m5.mp3 """
import sys
import numpy as np
SR = 44100
BPM = 140
B = 60 / BPM                     # 한 박(초)
BARS = 32
N = round(BARS * 4 * B * SR)     # 한 바퀴 길이(점)
rng = np.random.default_rng(7)
L = {}                           # 겹: 이름 → 두 귀 소리


def bus(k):
    return L.setdefault(k, np.zeros((2, N)))


def put(k, t, x, v=1.0, pan=0.0):
    """t 박자 자리에 소리 x 를 놓는다. 끝을 넘으면 처음으로 돌아간다."""
    b = bus(k)
    i = round(t * B * SR)
    idx = (i + np.arange(len(x))) % N
    a = (pan + 1) * np.pi / 4
    np.add.at(b[0], idx, x * v * np.cos(a) * 1.414)
    np.add.at(b[1], idx, x * v * np.sin(a) * 1.414)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


_c = {}


def saw(f, d, cut, res=0.0, det=0.0, decay=None):
    """톱니 소리를 배음으로 쌓는다. cut 은 밝기(Hz), decay 가 있으면 그만큼 빨리 어두워진다."""
    key = (round(f, 2), round(d, 4), cut, res, det, decay)
    if key in _c:
        return _c[key]
    t = tt(d)
    y = np.zeros_like(t)
    for dt in ([0.0] if det == 0 else [-det, 0.0, det]):
        g = f * 2 ** (dt / 1200)
        for n in range(1, int(min(11000, cut * 5) / g) + 1):
            h = n * g
            c = cut if decay is None else cut * (0.18 + 0.82 * np.exp(-t / decay))
            a = 1 / (1 + (h / c) ** 4) * (1 + res * np.exp(-((h / c - 1) / 0.18) ** 2)) / n
            y += a * np.sin(2 * np.pi * h * t + n * dt)
    _c[key] = y
    return y


def env(d, a=0.004, r=0.03):
    t = tt(d)
    return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)


def noise(d, lo, hi):
    n = int(d * SR)
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    X *= (1 / (1 + (lo / (f + 1)) ** 4)) * (1 / (1 + (f / hi) ** 4))
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def pluck(f, d, bright=0.5):
    """가야금처럼 뜯는 소리: 줄이 떨리는 것을 흉내 낸다. 음이 살짝 미끄러져 내려온다."""
    key = ('p', round(f, 2), round(d, 3), bright)
    if key in _c:
        return _c[key]
    t = tt(d)
    y = np.zeros_like(t)
    bend = 1 + 0.012 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f * bend) / SR
    for n in range(1, 26):
        h = n * f
        if h > 12000:
            break
        a = np.sin(np.pi * n * 0.17) / n ** (1.35 - 0.5 * bright)
        y += a * np.exp(-t * (1.6 + 0.0011 * h + n * 0.16)) * np.sin(ph * n * (1 + 0.00009 * n * n))
    y += 0.25 * np.exp(-t / 0.006) * rng.standard_normal(len(t))
    _c[key] = y * env(d, 0.001, 0.05)
    return _c[key]


# ── 화음: 여덟 마디 ──  (뿌리, 화음 소리들)
CH = [(38, [62, 65, 69]), (38, [62, 65, 72]), (34, [62, 65, 70]), (36, [60, 64, 67]),
      (38, [62, 65, 69]), (41, [60, 65, 69]), (43, [62, 67, 70]), (45, [61, 64, 69])]

# ── 북 ──
t = tt(0.34)
kick = np.sin(2 * np.pi * (47 * t + 118 * 0.032 * (1 - np.exp(-t / 0.032)))) * np.exp(-t / 0.12) + 0.35 * np.exp(-t / 0.003) * rng.standard_normal(len(t))
t = tt(0.26)
snare = 0.55 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) + 0.9 * noise(0.26, 1400, 9000) * np.exp(-t / 0.07)
t = tt(0.05)
hat = noise(0.05, 7500, 15000) * np.exp(-t / 0.013)
t = tt(0.24)
ohat = noise(0.24, 6500, 14000) * np.exp(-t / 0.075)
t = tt(0.5)
drum = np.sin(2 * np.pi * (78 * t + 60 * 0.05 * (1 - np.exp(-t / 0.05)))) * np.exp(-t / 0.16) + 0.3 * noise(0.5, 300, 2500) * np.exp(-t / 0.03)   # 큰북
duck = np.ones(N)                # 킥이 칠 때 다른 소리를 눌러 준다
for bar in range(BARS):
    sec = bar // 8
    for q in range(4):
        b = bar * 4 + q
        if sec != 2 or bar % 8 >= 6:
            if not (bar % 8 == 7 and q == 3):
                put('kick', b, kick, 0.95)
                i = round(b * B * SR)
                w = np.arange(int(0.30 * SR))
                duck[(i + w) % N] *= 1 - 0.62 * np.exp(-w / SR / 0.085)
        if sec in (1, 3) and q in (1, 3):
            put('drum', b, snare, 0.50, 0.05)
        if sec in (0, 1, 3):
            put('drum', b + 0.5, ohat, 0.17, 0.25)
        for s in range(4):
            if sec != 2 or bar % 8 >= 4:
                put('drum', b + s / 4, hat, (0.16, 0.07, 0.12, 0.08)[s] * (1.25 if sec == 3 else 1), -0.3 if s % 2 else 0.3)
    if sec == 2:                 # 쉬어 가는 마디: 큰북이 드문드문
        for q, v in ((0, 0.8), (1.5, 0.42), (2.5, 0.55)):
            put('drum', bar * 4 + q, drum, v)
    if bar % 8 == 7:             # 마디 끝의 몰아치기
        for s in range(8):
            put('drum', bar * 4 + 2 + s / 4, snare if s % 2 else drum, 0.18 + 0.05 * s, (s % 3 - 1) * 0.35)

# ── 낮은 줄: 여덟째 음표로 달린다 ──
PB = [0, 0, 12, 0, 0, 12, 0, 7]
for bar in range(BARS):
    r, _ = CH[bar % 8]
    sec = bar // 8
    for s in range(8):
        if sec == 2 and bar % 8 < 4:
            if s == 0:
                x = saw(hz(r), 4 * B * 0.98, 190, 0.3, 6)
                put('bass', bar * 4, x * env(4 * B * 0.98, 0.05, 0.25), 0.34)
            continue
        x = saw(hz(r + PB[s]), B / 2 * 0.92, 620 if sec == 3 else 430, 1.1, 5, 0.09)
        put('bass', bar * 4 + s / 2, x * env(B / 2 * 0.92, 0.003, 0.03), 0.40)

# ── 잘게 흐르는 소리(16분음표) ──
PA = [0, 2, 1, 2, 3, 1, 2, 0, 3, 2, 1, 2, 0, 1, 3, 2]
for bar in range(BARS):
    _, c = CH[bar % 8]
    sec = bar // 8
    n = c + [c[0] + 12]
    for s in range(16):
        cut = {0: 900, 1: 1500, 2: 700 + 90 * (bar % 8) * 2, 3: 2400}[sec]
        m = n[PA[s]] + (12 if sec == 3 and s % 4 == 2 else 0)
        x = saw(hz(m), B / 4 * 1.5, cut, 0.9, 4, 0.06)
        put('arp', bar * 4 + s / 4, x * env(B / 4 * 1.5, 0.002, 0.05), 0.115 * (1.25 if s % 4 == 0 else 0.9), 0.55 * np.sin(s * 1.1 + bar))

# ── 넓게 깔리는 소리 ──
for bar in range(BARS):
    _, c = CH[bar % 8]
    sec = bar // 8
    d = 4 * B * 1.06
    for j, m in enumerate(c):
        x = saw(hz(m), d, 1300 if sec == 2 else 800, 0.0, 11)
        put('pad', bar * 4, x * env(d, 0.22, 0.30), 0.050 * (1.5 if sec == 2 else 1), (-0.7, 0.0, 0.7)[j])

# ── 가락: 다섯 음으로만 된 뜯는 소리 ── (박, 음, 길이)
M1 = [(0, 74, 1), (1, 77, .5), (1.5, 79, 1), (2.5, 81, 1.5), (4, 79, .5), (4.5, 77, .5), (5, 74, 1), (6, 72, 1), (7, 74, 1),
      (8, 70, 1), (9, 74, .5), (9.5, 77, 1), (10.5, 79, 1.5), (12, 76, .5), (12.5, 79, .5), (13, 84, 1.5), (14.5, 81, .5), (15, 79, 1)]
M2 = [(0, 81, .75), (.75, 84, .75), (1.5, 86, 1.5), (3, 84, .5), (3.5, 81, .5), (4, 79, .75), (4.75, 81, .75), (5.5, 77, 1.5), (7, 74, 1),
      (8, 79, .75), (8.75, 82, .75), (9.5, 86, 1.5), (11, 84, .5), (11.5, 82, .5), (12, 81, 1), (13, 85, 1), (14, 88, 1), (15, 81, 1)]
for sec, v in ((1, .24), (3, .27)):
    for off, M in ((0, M1), (16, M2)):
        for b, m, d in M:
            f = hz(m)
            put('lead', sec * 32 + off + b, pluck(f, min(1.6, d * B + 0.9), .7), v, -0.12)
            if sec == 3:
                x = saw(f, d * B * .95, 2600, .2, 9)
                put('lead', sec * 32 + off + b, x * env(d * B * .95, .01, .06), .060, .2)
for b, m in ((0, 74), (3, 72), (4, 69), (7, 72), (8, 70), (11, 74), (12, 76), (14, 72), (16, 74), (19, 77), (20, 81), (24, 79), (27, 82), (28, 81), (30, 85)):
    put('lead', 64 + b, pluck(hz(m), 2.4, .35), .26, .15)
    put('lead', 64 + b + .75, pluck(hz(m), 2.0, .2), .10, -.5)

# ── 차오르는 바람 소리: 다음 부분으로 넘어가기 직전 ──
for b in (30, 62, 94, 126):
    d = 2 * B
    t = tt(d)
    put('fx', b, noise(d, 900, 7000) * (t / d) ** 2.4, .22)
for b in (0, 32, 96):
    t = tt(2.6)
    put('fx', b, noise(2.6, 2500, 12000) * np.exp(-t / .55), .22)

# ── 섞기 ──
for k in ('bass', 'arp', 'pad'):
    L[k] *= duck


def wet(x, d, damp):
    """빙 도는 울림"""
    n = int(d * 3 * SR)
    t = np.arange(n) / SR
    out = np.zeros_like(x)
    f = np.fft.rfftfreq(N, 1 / SR)
    for c in range(2):
        h = np.zeros(N)
        h[:n] = np.random.default_rng(3 + c).standard_normal(n) * np.exp(-t / d) * np.clip(t / .012, 0, 1)
        H = np.fft.rfft(h) / np.sqrt(n * .2) / (1 + (f / damp) ** 2) * (1 / (1 + (220 / (f + 1)) ** 2))
        out[c] = np.fft.irfft(np.fft.rfft(x[c] * .8 + x[1 - c] * .2) * H, N)
    return out


def echo(x, beats, k=.38, n=4):
    y = np.zeros_like(x)
    for i in range(1, n + 1):
        z = np.roll(x, round(beats * i * B * SR), axis=1) * k ** i
        y += z if i % 2 else z[::-1]
    return y


mix = L['kick'] * .80 + L['drum'] * .9 + L['bass'] * 1.0 + L['arp'] + L['pad'] * 1.1 + L['lead'] + L['fx']
mix += echo(L['lead'], .75) * .75 + echo(L['arp'], .75, .32, 3) * .55
mix += wet(L['lead'] * .9 + L['pad'] * 1.0 + L['arp'] * .45 + L['drum'] * .12 + L['fx'] * .5, .75, 4200) * .22
mix /= np.sqrt(np.mean(mix ** 2)) / .155
mix = np.tanh(mix * 1.05) * .93
lead, tail = int(.25 * SR), int(.6 * SR)
y = np.concatenate([mix[:, -lead:], mix, mix[:, :tail]], axis=1)
import wave
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1).T * 32767).astype('<i2').tobytes())
print('한 바퀴', N / SR, '초', {k: round(float(np.sqrt(np.mean(v ** 2))), 3) for k, v in L.items()})

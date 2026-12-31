#!/usr/bin/env python3
"""Caption/voice sync gate (Ziv 2026-12-31, after #55 captions ran out of sync with the voice).
align.py has no speech recognition: it guesses phrase boundaries from pauses + letter counts. When the voice skips
pauses it can hand one phrase too much time and the next one almost none, and captions drift for a few seconds.
This check measures every phrase's speaking rate (letters per second of the sped-up voice) and fails on impossible
rates.  Usage: check_timeline.py EPDIR [--quiet]   exit 1 = FAIL (fix timeline.json before building)."""
import sys, json, re, statistics
ep = sys.argv[1].rstrip('/'); quiet = '--quiet' in sys.argv
t = json.load(open(f'{ep}/timeline.json'))
ph = t['phrases']; A = t['segA']; B = t['segB']
L = [len(re.sub(r'[^\w]', '', p)) for p in ph]
R = [l / max(.05, b - a) for l, a, b in zip(L, A, B)]
med = statistics.median(R)
bad = []
for i, (p, l, a, b, r) in enumerate(zip(ph, L, A, B, R)):
    lo, hi = med * .45, med * 1.9          # far slower / faster than this voice's own median = wrong boundary
    if l >= 4 and (r < lo or r > hi): bad.append((i, p, a, b, r))
if not quiet or bad:
    print(f'median {med:.1f} letters/s; allowed {med*.45:.1f}-{med*1.9:.1f}')
    for i, p, a, b, r in bad: print(f'  BAD {i:2d} {a:6.2f}-{b:6.2f} {r:5.1f}/s  {p}')
print('PASS  caption sync' if not bad else f'FAIL  caption sync: {len(bad)} phrase(s) with impossible timing — fix timeline.json (listen around those times)')
sys.exit(1 if bad else 0)

#!/bin/bash
# 7.4 v4.0 body build. Segs in film-l1/build/seg-l4v40, concat list seg-l4v40/concat.txt.
# Kept v3.0 segs (re-encoded from original takes, same offsets as build-v30/build-l4-body30.sh):
# s01 T1-preview-pp8.mkv @2.0 642f; s02 T2-setup-env.mkv @0.0 580f; s03 T2-setup-env.mkv @19.32 588f;
# s06 T6-run-comment.mkv @2.0 503f; s07 T7-run-label.mkv @2.0 702f (+tpad clone 126);
# s09 T9b-artifacts.mkv @18.5 472f (+tpad clone 31).
# New/re-cut: s04a T4 take 52 720f; s04b T4 take 96 390f (+zoompan 1.0->1.12);
# s04c T4 take 115 255f; s05 T4 take 123.5 945f; s08a1 T4 take 156 420f; s08b T9 take 12.5 660f;
# s08a2 T4 take 180 315f; s08a3 T4 take 194 255f (+zoompan); cards s00 126f, s10a 240f, s10b 364f.
# Order: s00 s01 s02 s03 s04a s04b s04c s05 s06 s07 s08a1 s08b s08a2 s08a3 s09 s10a s10b = 8177f = 272.568s
# NOTE: extracting segs from the stamped v3.0 mp4 left ~0.08s/seg container padding (pts drift);
# always re-encode from the original takes instead.

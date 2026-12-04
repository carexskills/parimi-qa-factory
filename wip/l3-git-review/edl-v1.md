# 7.3 EDL v1 (take-relative seconds, speed -> out duration)
# Speech: N01 19.04 N02 17.28 N03 30.60 N04 24.60 N05 21.08 N06 16.80 N07 33.36 N08 21.60 N09 19.48 (183.72)
# Leads 0.3-0.6s, arithmetic gaps <=1.1. Body target ~218.8s.

S0  title card (cards-l3/title.png)                     4.2
S1  N01 (T1b-pr.mkv)                                    20.7
    w01  8.40-18.00 @1.50 -> 6.40   PR main top, merged box
    w02 24.00-33.80 @1.60 -> 6.13   commits scroll
    w03 36.10-45.60 @2.20 -> 4.32   checks tab (frozen 9.5/2.2=4.3 OK)
    w04 48.20-55.00 @1.75 -> 3.89   files page
S2  N02+N03 (T2-factory.mkv)                            50.7
    w05  7.90-16.00 @1.05 -> 7.71   L61 branch step (frozen 8.1/1.05=7.7 OK)
    w06 16.00-27.00 @0.85 -> 12.94  L61 jiggle zone
    w07 38.50-45.90 @0.95 -> 7.79   L600 Report pass
    w08 46.00-56.00 @0.90 -> 11.11  gh pr create 617 zone
    w09 56.00-65.50 @0.85 -> 11.18  PR_URL + jira-writeback tail
S3  N04 (T3b-ci.mkv)                                    25.9
    w10 14.40-42.90 @1.10 -> 25.91  ci.yml full view, selections (runs 4.4/4.3 -> <=4.0)
S4  N05 (T4c-setup.mkv)                                 21.96
    w11  0.30-22.26 @1.00 -> 21.96  mkdir/init/branch (launch freeze 3.7 OK)
S5  N06 (T5-codex.mkv)                                  17.8
    w12 28.00-36.00 @2.00 -> 4.00   prompt scroll+select
    w13 63.00-71.00 @1.30 -> 6.15   paste + submit (frozen 8/1.3=6.2 OK)
    w14 86.00-97.00 @1.45 -> 7.59   codex work + "Created ci.yml"
S6  N07 (T6c-plant.mkv)                                 34.6
    w15 31.00-38.50 @1.00 -> 7.50   sha256sum OK
    w16 45.50-56.50 @1.00 -> 11.00  README commit + leak plant + commit
    w17 59.50-71.50 @1.25 -> 9.60   RED scan + finding (frozen 6.3/1.25=5.0 OK)
    w18 72.00-80.20 @1.35 -> 6.07   reset + GREEN (frozen 7.7/1.35=5.7 OK)
S7  N08 (T1b reuse + T7-rules.mkv)                      22.4
    w19 T1b  8.40-16.00 @1.00 -> 7.60  merged box (frozen 5.7 OK)
    w20 T1b 36.10-45.60 @1.30 -> 7.31  checks tab (frozen 9.5/1.3=7.3 OK)
    w21 T7  26.50-34.00 @1.00 -> 7.50  my-rules line 10 selected
S8  N09 (cards)                                         20.5
    w22 rule card (cards-l3/rule.png)  8.0
    w23 close card (cards-l3/close.png) 12.5  (N09 tail may run into outro music)

BODY TOTAL ~218.8s
Audio: N01 at S0_end+0.6; then each next line <=1.1 arithmetic gap. N09 tails into outro.

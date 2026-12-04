#!/bin/bash
cat 7.5-v4.0.mp4.part00 7.5-v4.0.mp4.part01 7.5-v4.0.mp4.part02 7.5-v4.0.mp4.part03 7.5-v4.0.mp4.part04 > 7.5-v4.0.mp4
sha256sum -c sha256-final.txt

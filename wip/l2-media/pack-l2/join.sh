#!/bin/bash
cat 7.2-v3.0.mp4.part00 7.2-v3.0.mp4.part01 7.2-v3.0.mp4.part02 7.2-v3.0.mp4.part03 7.2-v3.0.mp4.part04 > 7.2-v3.0.mp4
sha256sum -c sha256-final.txt

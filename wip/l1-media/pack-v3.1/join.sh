#!/bin/bash
cat 7.1-v3.1.mp4.part00 7.1-v3.1.mp4.part01 7.1-v3.1.mp4.part02 7.1-v3.1.mp4.part03 > 7.1-v3.1.mp4
sha256sum -c sha256-final.txt

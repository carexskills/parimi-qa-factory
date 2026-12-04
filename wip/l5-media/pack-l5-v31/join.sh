#!/bin/bash
cat 7.5-v3.1.mp4.part* > 7.5-v3.1.mp4
sha256sum -c sha256-final.txt

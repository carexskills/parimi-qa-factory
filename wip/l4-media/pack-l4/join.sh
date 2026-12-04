#!/bin/bash
cat 7.4-v3.0.mp4.part* > 7.4-v3.0.mp4
sha256sum -c sha256-final.txt

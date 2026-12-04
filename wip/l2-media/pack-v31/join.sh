#!/bin/bash
cat 7.2-v3.1.mp4.part* > 7.2-v3.1.mp4
sha256sum -c sha256-final.txt

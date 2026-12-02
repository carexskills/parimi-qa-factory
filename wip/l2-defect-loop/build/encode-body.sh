#!/bin/bash
cd /home/sandbox/qa/video-s7/7.2/build
/usr/bin/ffmpeg -nostdin -y -loop 1 -t 3.5 -i ../cards/title.png -loop 1 -t 25.0 -i ../stills/PP-10-jira.png -loop 1 -t 21.1 -i ../stills/planner-md.png -loop 1 -t 20.1 -i ../stills/generator-md.png -loop 1 -t 38.6 -i ../stills/healer-md.png -loop 1 -t 33.3 -i ../stills/run-red-46618077052.png -loop 1 -t 23.9 -i ../stills/run-green-46628160586.png -i ../takes/T1.mp4 -i ../takes/T2.mp4 -i ../takes/T3.mp4 -i ../takes/T4.mp4 -loop 1 -t 15.3 -i ../cards/rule.png -loop 1 -t 15.0 -i ../cards/close.png  -filter_complex_script body-filter.txt -map '[v]' -c:v libx264 -preset medium -crf 18 -bf 0 -g 60 -pix_fmt yuv420p -an body-v.mp4
echo EXIT=$?

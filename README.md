# Grace Hopper and the Mark II moth - 23.2 s English short (folder 08_hopper)

Voice: public/hopper/voice.wav (leveled by gain only, 23.20 s, timing untouched). Sound effects already mixed: out/audio_mix_b8.wav.
The video runs exactly as long as the voiceover. Channel mark (YouTube icon + "Plot Twist History", top right, no background) is built in:
to change the name, edit BRAND in src/videos/08_hopper/look.ts.

## On GitHub (no commands): Actions -> render -> Run workflow (defaults are already filled in) -> download the "video" artifact.
## On your own machine / rented server (Node 18+ and ffmpeg installed):
    npm install
    ./render_video.sh
    # result: out/08_hopper.mp4
## Plain commands (Windows cmd):
    set VIDEO=08_hopper
    npx remotion render src/index.ts Video out/silent.mp4 --concurrency=4 --gl=swangle --timeout=300000
    ffmpeg -i out/silent.mp4 -i out/audio_mix_b8.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/08_hopper.mp4

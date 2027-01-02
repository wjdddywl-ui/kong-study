# 목소리 다시 만들기
앱의 말을 바꾸면 자동 검사가 '소리 파일 없음'으로 실패합니다. 그때 아래를 실행합니다(이미 만든 글은 건너뜁니다).

1. 모델 받기: [sherpa-onnx 배포 페이지](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models)의 `sherpa-onnx-supertonic-3-tts-int8-2026-05-11`, 받아쓰기 확인용 `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17`(asr-models)
2. `pip install sherpa-onnx numpy soundfile`, `ffmpeg` 설치
3. `node tools/voice/list.mjs > 목록.json`
4. `python tools/voice/make.py 목록.json 작업폴더 음성모델폴더 받아쓰기모델폴더 0 1` (나눠서 돌리려면 마지막 두 숫자를 `0 4`, `1 4`, …)
5. `python tools/voice/pack.py 목록.json 작업폴더 voice`

목소리는 Supertone의 [Supertonic 3](https://github.com/supertone-inc/supertonic)로 만든 AI 합성 음성이며, 실제 사람의 녹음이 아닙니다. 모델 사용 조건은 그 저장소의 라이선스 안내를 따릅니다.

`fixed/`에는 자동으로 만들면 끊기거나 뭉개지는 소리(치읓·키읔·티읕·피읖·히읗)를 따로 다듬어 두었습니다. 지읒·비읍처럼 자연스러운 이름의 뒷소리에 첫소리만 이어 붙인 것입니다.

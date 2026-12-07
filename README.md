# 쿠팡 배송기사 이탈 예측과 리텐션 전략

- **수업명:** AI스마트워크 (기말 대체 과제)
- **부제목:** 쿠팡 배송기사 이탈 예측과 리텐션 정책 분석 보고서
- **제작자:** 박장우 (사회복지학과 3학년 · 20212328)

## 프로젝트 구조

```text
.
├── index.html
├── README.md
├── netlify.toml
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   ├── audio/
│   │   └── music.mp3
│   └── images/
│       ├── ebook-cover.jpg
│       └── motion-preview.jpg
└── content/
    ├── ebook-reader.html
    └── motion-effect.html
```

## 주요 구성

- **HOME:** 과제 제목, 학생 정보, E-book / Motion Effect / AI 활용 기록 미리보기 카드 제공
- **E-BOOK:** 16페이지 양면 페이지 넘김 효과, 목차, 썸네일, 확대·축소를 지원하는 기존 전자책 보고서 통합
- **MOTION EFFECT:** 5개 장면 애니메이션, 한국어 음성 내레이션, 자막, 자체 배경음을 포함한 기존 모션 콘텐츠 통합 및 상단 음악 플레이어 연동
- **AI 활용 기록:** ChatGPT, Claude, Gemini, Antigravity의 실제 활용 작업과 기여 내역을 카드형으로 정리
- **공통 배경음악 플레이어:** 상단 헤더에서 `Foggy Day · VirtueXII` 재생/일시정지 및 음량 제어(자동 재생 비활성, 반복 재생, 다운로드 버튼 미제공)

## Netlify 배포 설정

- **Build command:** 비움 (정적 HTML/CSS/JS 사이트)
- **Publish directory:** `.` (프로젝트 루트)
- `netlify.toml`에 `publish = "."` 및 동일 출처 iframe 허용(`X-Frame-Options = "SAMEORIGIN"`)이 설정되어 있습니다.

## 음원 출처 및 라이선스 안내

- **곡명:** Foggy Day
- **아티스트:** VirtueXII
- **출처:** [Foggy Day — VirtueXII (Pixabay)](https://pixabay.com/music/late-foggy-day-261590/)
- **라이선스 요약:** [Pixabay Content License Summary](https://pixabay.com/service/license-summary/)

본 웹사이트는 과제 발표 및 열람 목적의 통합 웹 콘텐츠이며, 별도의 음원 다운로드 기능이나 독립 음원 배포 페이지를 제공하지 않습니다.

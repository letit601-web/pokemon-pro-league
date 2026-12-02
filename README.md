# Pokémon Pro League

Static single-page app hosted with GitHub Pages.

## Source layout

- `index.html`: page shell and app sections
- `assets/css/app.css`: presentation styles
- `assets/js/`: storage fallback, Effect DB, battle engine, input-safety helpers, app logic and mobile navigation
- `assets/sprites/`: on-demand WebP Pokémon sprites
- `assets/icons/`: app icon

## iPhone / iPad

- Safari에서 상단 **내보내기**를 누르고 공유 창의 **파일에 저장**을 선택하면 JSON 백업을 보관할 수 있습니다. 파일 공유를 지원하지 않는 환경에서는 다운로드를 사용합니다.
- 세이브는 브라우저 저장 공간에 있습니다. 브라우저 데이터를 지우거나 기기·브라우저를 바꾸기 전에 내보내기로 백업하세요. Safari와 홈 화면에 추가한 웹 앱의 저장 공간은 분리될 수 있으므로, 필요하면 파일을 내보낸 뒤 가져오세요.

## Validation

Node.js 20 or newer is recommended. No package installation is needed.

```sh
npm test
npm run validate
```

Validation checks browser-script syntax, save-shape and inline-handler input safety, and the extracted sprite files.

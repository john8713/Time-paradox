// 온라인 방과 계정을 맡는 서버 주소. 게임을 GitHub Pages에서 열어도 이 서버에 연결된다.
// 서버 주소를 바꾸면 이 한 줄만 고치면 된다. 게임을 그 주소에서 직접 열 때는 자동으로 같은 곳을 쓴다.
const GAME_SERVER='https://time-paradox.john8713.workers.dev';
const serverURL=p=>{const here=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||/\.workers\.dev$/.test(location.hostname);return new URL('/'+p,here?location.origin:GAME_SERVER)};

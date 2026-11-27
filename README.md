# 원소결합 퍼즐

이온 결합을 퍼즐로 배우는 웹 게임입니다. 내 컴퓨터에서 실행하는 방법을 처음부터 정리했습니다.

## 만든사람
- 부산소프트웨어마이스터고등학교 1116 주인혁

## 1. 준비물 설치 (처음 한 번만)

Docker는 필요 없습니다. npm은 Node.js를 설치하면 같이 깔립니다.

**Windows**(winget이 있는 Windows 10/11)와 **Mac**(Homebrew가 있는 경우)에서는 3단계의 실행 파일이 아래 프로그램이 없을 때 직접 설치해 줍니다. 자동 설치가 안 되면 아래 안내대로 직접 설치합니다.

| 프로그램 | 용도 | 받는 곳 |
|---|---|---|
| **Node.js** (24.12 이상) | 게임 서버 실행 | https://nodejs.org (LTS 또는 Current) |
| **PostgreSQL** | 계정·진행도·플레이 기록 저장 | 아래 운영체제별 안내 |

### Windows

1. https://nodejs.org 에서 Node.js를 받아 설치합니다. 설치 화면은 기본값 그대로 두고 "Next"를 누르면 됩니다.
2. https://www.postgresql.org/download/windows/ 에서 PostgreSQL 설치 프로그램을 받아 설치합니다.
   - 설치 중에 **비밀번호**를 정하라는 화면이 나옵니다. 이 비밀번호는 꼭 기억하세요. 게임을 처음 실행할 때 물어봅니다.
   - 포트는 기본값 `5432` 그대로 둡니다.
   - 설치가 끝나면 PostgreSQL이 자동으로 켜집니다.

### Mac

1. https://nodejs.org 에서 Node.js를 받아 설치합니다.
2. [Homebrew](https://brew.sh)가 있으면 터미널에서 다음을 실행합니다.
   ```sh
   brew install postgresql@18
   brew services start postgresql@18
   ```
   Homebrew가 없으면 https://postgresapp.com 을 설치하고 앱에서 "Start"를 누릅니다.

## 2. 게임 받기

GitHub 페이지에서 **Code → Download ZIP**을 누르고 받은 파일의 압축을 풉니다.
git을 쓴다면 다음 명령으로 받아도 됩니다.

```sh
git clone https://github.com/bellround/onepush.git
```

## 3. 실행하기

| 운영체제 | 실행 방법 |
|---|---|
| Windows | 폴더 안의 **`start.bat`** 을 더블클릭 |
| Mac | 폴더 안의 **`start.command`** 를 더블클릭 |
| 터미널 | 폴더에서 `npm start` |

실행하면 다음 과정이 자동으로 진행됩니다.

0. Node.js나 PostgreSQL이 없으면 설치합니다. Windows에서 PostgreSQL 설치 창이 뜨면 **비밀번호를 정하고 기억하세요**. 포트는 `5432` 그대로 둡니다. 설치가 끝나도 게임이 안 켜지면 실행 파일을 한 번 더 더블클릭합니다.
1. 필요한 패키지를 설치합니다. 처음 한 번만 하며 1~2분 걸립니다.
2. PostgreSQL에 `ion_puzzle` 데이터베이스를 만듭니다. 이것도 처음 한 번만 합니다.
   - Windows에서는 여기서 PostgreSQL 사용자 이름과 비밀번호를 묻습니다. 사용자 이름은 그냥 Enter를 누르고(`postgres`), 비밀번호는 설치할 때 정한 것을 입력합니다.
3. 게임을 빌드하고 서버를 켭니다.
4. 브라우저에서 **http://localhost:3000** 이 자동으로 열립니다.

게임을 끄려면 검은 창(명령 창)을 닫거나 `Ctrl + C`를 누릅니다.

> 접속 정보와 관리자 비밀번호는 `data/local-postgres-setup.env` 에 저장됩니다. 이 파일은 다른 사람과 공유하거나 GitHub에 올리지 마세요.
> 관리자 페이지 주소는 http://localhost:3000/irdmin 입니다. 비밀번호는 위 파일의 `ADMIN_PASSWORD` 값입니다.

## 문제 해결

| 증상 | 해결 |
|---|---|
| `Node.js 24.12 이상이 필요합니다` | https://nodejs.org 에서 최신 버전을 다시 설치합니다. |
| `PostgreSQL이 꺼져 있습니다` | Windows: 시작 메뉴에서 "서비스"를 열고 `postgresql` 항목을 시작합니다. Mac: `brew services start postgresql@18` 을 실행합니다. |
| `DB 접속 실패: password authentication failed` | 비밀번호가 틀렸습니다. 다시 실행해서 올바른 비밀번호를 입력합니다. |
| 비밀번호를 잘못 저장했거나 DB 설정을 처음부터 다시 하고 싶음 | `data/local-postgres-setup.env` 파일을 지우고 다시 실행합니다. |
| `Startup failed: check database...` | PostgreSQL이 켜져 있는지 확인합니다. 그래도 안 되면 위처럼 env 파일을 지우고 다시 실행합니다. |
| Mac에서 "확인되지 않은 개발자" 경고가 뜸 | `start.command` 를 우클릭하고 **열기**를 누릅니다. |
| Mac에서 더블클릭해도 실행되지 않음 | 터미널에서 `chmod +x start.command` 를 실행한 뒤 다시 더블클릭합니다. |
| `EADDRINUSE` (포트 3000 사용 중) | 이미 켜진 게임 창이 있는지 확인하고 닫습니다. |

## 개발자용

| 명령 | 설명 |
|---|---|
| `npm run dev` | 화면 개발 서버 (http://localhost:5173). API를 쓰려면 다른 창에서 `npm run server` 를 같이 켭니다. |
| `npm run server` | API·게임 서버 (포트 3000, `dist/` 를 서빙) |
| `npm run build` | 배포용 빌드 |
| `npm test` / `npm run lint` | 테스트 / 린트 |

서버 배포와 환경 변수 설명은 [DEPLOYMENT.md](DEPLOYMENT.md)에 있습니다.

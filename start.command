#!/bin/bash
# Mac에서 더블클릭하면 게임을 실행한다. Node.js·PostgreSQL이 없으면 Homebrew로 설치한다.
cd "$(dirname "$0")" || exit 1
eval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null || /usr/local/bin/brew shellenv 2>/dev/null)"

manual() {
  echo "자동 설치 실패. 아래를 설치한 뒤 다시 실행하세요."
  echo "  Node.js    : https://nodejs.org"
  echo "  PostgreSQL : https://postgresapp.com (설치 후 앱에서 Start)"
  read -r -p "Enter를 누르면 닫힙니다."
  exit 1
}

if ! command -v node >/dev/null; then
  command -v brew >/dev/null || manual
  echo "Node.js가 없어 Homebrew로 설치합니다..."
  brew install node || manual
fi

if ! command -v postgres >/dev/null && ! ls /Applications/Postgres.app >/dev/null 2>&1; then
  command -v brew >/dev/null || manual
  echo "PostgreSQL이 없어 Homebrew로 설치합니다..."
  brew install postgresql@18 && brew services start postgresql@18 || manual
  sleep 3
fi

npm start

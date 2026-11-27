// 한 번에 실행: 의존성 설치 → 로컬 DB·환경파일 준비 → 빌드 → 서버 실행 → 브라우저 열기 (npm start)
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { execSync, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { createInterface } from 'node:readline/promises'

const ENV = 'data/local-postgres-setup.env'
const URL = 'http://localhost:3000'
const run = cmd => execSync(cmd, { stdio: 'inherit' })
const fail = message => { console.error(`\n[실행 실패] ${message}\n`); process.exit(1) }

const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 24 || (major === 24 && minor < 12)) fail(`Node.js 24.12 이상이 필요합니다 (현재 ${process.version}). https://nodejs.org 에서 최신 버전을 설치하세요.`)

if (!existsSync('node_modules')) run('npm install')

// 처음 한 번만: PostgreSQL에 ion_puzzle DB를 만들고 접속 정보를 data/에 저장한다.
if (!existsSync(ENV)) {
  const { default: pg } = await import('pg')
  const createDb = async (user, password) => {
    const client = new pg.Client({ host: 'localhost', port: 5432, database: 'postgres', user, password, connectionTimeoutMillis: 5000 })
    await client.connect()
    try {
      if (!(await client.query("SELECT 1 FROM pg_database WHERE datname = 'ion_puzzle'")).rowCount) await client.query('CREATE DATABASE ion_puzzle')
      return (await client.query('SELECT current_user AS name')).rows[0].name
    } finally { await client.end() }
  }
  let user, password
  try { user = await createDb() } catch (error) {
    if (error.code === 'ECONNREFUSED') fail('PostgreSQL이 꺼져 있습니다. PostgreSQL을 설치·실행한 뒤 다시 시도하세요 (README 참고).')
    // 기본 계정으로 안 되면(Windows 설치본 등) 설치할 때 정한 계정·비밀번호를 묻는다.
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    user = (await rl.question('PostgreSQL 사용자 이름 (그냥 Enter = postgres): ')).trim() || 'postgres'
    password = await rl.question('PostgreSQL 비밀번호 (설치할 때 정한 것): ')
    rl.close()
    try { user = await createDb(user, password) } catch (retry) { fail(`DB 접속 실패: ${retry.message}`) }
  }
  const auth = encodeURIComponent(user) + (password ? `:${encodeURIComponent(password)}` : '')
  mkdirSync('data', { recursive: true })
  writeFileSync(ENV, `DATABASE_URL=postgresql://${auth}@localhost:5432/ion_puzzle\nADMIN_PASSWORD=${randomBytes(16).toString('hex')}\nPUBLIC_ORIGIN=${URL}\nBASE_PATH=\n`, { mode: 0o600 })
  console.log(`환경파일 생성: ${ENV} (관리자 비밀번호도 여기 있음)`)
}

run('npm run build')
const server = spawn('npm run server', { stdio: 'inherit', shell: true })
server.on('exit', code => process.exit(code ?? 0))

// 서버가 응답하면 브라우저를 연다.
for (let i = 0; i < 60; i++) {
  if (await fetch(URL).then(() => true, () => false)) {
    const open = process.platform === 'win32' ? `start "" ${URL}` : process.platform === 'darwin' ? `open ${URL}` : `xdg-open ${URL}`
    execSync(open, { stdio: 'ignore' })
    console.log(`\n게임 실행 중: ${URL}  (끄려면 이 창을 닫거나 Ctrl+C)\n`)
    break
  }
  await new Promise(resolve => setTimeout(resolve, 500))
}

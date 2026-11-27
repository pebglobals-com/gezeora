import { spawn } from 'node:child_process'
import { openSync } from 'node:fs'

const log = openSync('dev-server.log', 'w')

const child = spawn('cmd.exe', ['/c', 'npm run dev -- --port 5173 --host 127.0.0.1'], {
  cwd: process.cwd(),
  detached: true,
  stdio: ['ignore', log, log],
  windowsHide: true,
})

child.unref()

console.log(`Dev server starting (pid ${child.pid}). Logs: dev-server.log`)

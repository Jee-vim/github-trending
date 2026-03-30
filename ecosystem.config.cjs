module.exports = {
  apps: [{
    name: 'github-trending',
    script: './dist/index.js',
    cwd: '/home/jee/Work/personal/cli/github-trending',
    interpreter: 'node',
    autorestart: false,
    cron_restart: '0 7 * * *',
    env: {}
  }]
}

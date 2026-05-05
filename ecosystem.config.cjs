module.exports = {
  apps: [
    {
      name: 'github-trending',
      script: './dist/index.js',
      cwd: '.',
      interpreter: 'none',
      instances: 1,
      autorestart: false,
      maxRestarts: 0,
      exp_backoff_restart_delay: 100,
      cron_restart: '0 7 * * *',
      wait_ready: false,
      listen_timeout: 60000,
      kill_timeout: 5000,
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
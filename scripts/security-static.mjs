import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const env = { ...process.env, SEMGREP_SEND_METRICS: 'off' };
if (process.platform === 'darwin' && !env.SSL_CERT_FILE && existsSync('/etc/ssl/cert.pem')) {
  env.SSL_CERT_FILE = '/etc/ssl/cert.pem';
}
const result = spawnSync('semgrep', ['scan', '--config', '.semgrep.yml', '--error', '--disable-version-check', '--metrics=off', 'app', 'lib', 'scripts'], { stdio: 'inherit', env });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);

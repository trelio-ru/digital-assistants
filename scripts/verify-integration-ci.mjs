import {verifyHosted} from '@trelio/git-coordinator/hosted-ci';
const [mode, sha] = process.argv.slice(2);
if (mode !== '--prepare' || !/^[a-f0-9]{40}$/u.test(sha ?? '')) throw Error('Use --prepare SHA');
// The source tag verifier can read a local receipt but never run tests or
// publish a status. Keep native Codex discovery and the Windows VM separate.
const local = {
  supports: job => ['macos-latest', 'ubuntu-latest'].includes(job.labels?.[0])
    && job.name === 'Plugin package (' + job.labels[0] + ')',
  run({command}) {
    if (!process.versions.node.startsWith('22.')) throw Error('Plugin package CI requires Node.js 22');
    command('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund']);
    command('npm', ['test']);
  },
};
await verifyHosted(process.cwd(), sha, [{local, "file": "plugin-tests.yml", "jobs": ["Plugin package (ubuntu-latest)", "Plugin package (macos-latest)", "Plugin package (windows-latest)"]}], {prepare: true});

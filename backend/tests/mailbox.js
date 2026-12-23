import net from 'net';

// A tiny mail server for tests: it accepts real SMTP and keeps what it receives.
export async function openMailbox() {
  const mails = [];
  const server = net.createServer((socket) => {
    let data = null;
    let rest = '';
    const say = (line) => socket.write(`${line}\r\n`);
    socket.on('error', () => {});
    say('220 test');
    socket.on('data', (chunk) => {
      rest += chunk;
      let end;
      while ((end = rest.indexOf('\r\n')) !== -1) {
        const line = rest.slice(0, end);
        rest = rest.slice(end + 2);
        if (data !== null) {
          if (line === '.') {
            const raw = data.replace(/=\r\n/g, '');
            mails.push({ to: /^To: (.*)$/im.exec(raw)?.[1], raw });
            data = null;
            say('250 ok');
          } else data += `${line}\r\n`;
        } else if (/^EHLO/i.test(line)) socket.write('250-test\r\n250 AUTH PLAIN\r\n');
        else if (/^AUTH/i.test(line)) say('235 ok');
        else if (/^DATA/i.test(line)) { data = ''; say('354 go'); }
        else if (/^QUIT/i.test(line)) { say('221 bye'); socket.end(); }
        else say('250 ok');
      }
    });
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const env = { SMTP_HOST: '127.0.0.1', SMTP_PORT: String(server.address().port), SMTP_USER: 'u', SMTP_PASS: 'p', EMAIL_FROM: 'Shop <shop@test.local>', OWNER_EMAIL: 'owner@test.local' };
  const waitFor = async (match, ms = 4000) => {
    for (const until = Date.now() + ms; Date.now() < until; await new Promise((r) => setTimeout(r, 25))) {
      const found = mails.find(match);
      if (found) return found;
    }
    throw new Error(`No such email. Received: ${mails.map((m) => m.to).join(', ') || 'none'}`);
  };
  return { mails, env, waitFor, close: () => server.close() };
}

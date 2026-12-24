// Checks firestore.rules on a local copy of the database, never the live one:
//   firebase emulators:exec --only firestore --project demo-thirty "node build/test_rules.js"
const HOST = process.env.FIRESTORE_EMULATOR_HOST, P = 'demo-thirty', ROOT = `projects/${P}/databases/(default)/documents`;
if (!HOST || !/^(127\.0\.0\.1|localhost)/.test(HOST)) { console.log('Run me through the emulator'); process.exit(1); }
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (email) => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: email, user_id: email, email, email_verified: true, aud: P, iss: 'https://securetoken.google.com/' + P, iat: 1, exp: 4e9, firebase: { sign_in_provider: 'google.com' } })}.`;
const at = (entry) => entry.toLowerCase() + '@iitrpr.ac.in';
const CREATOR = at('2026AIB1099'), REP = at('2026CSB1202'), PAL = at('2026AIB1001'), OTHER = at('2026AIB1002'), OUT = 'someone@example.com';
const val = (v) => v === null ? { nullValue: null } : typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: v } : { mapValue: { fields: fields(v) } };
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)]));
const call = async (who, method, url, body) => (await fetch(`http://${HOST}/v1/${url}`, { method, headers: { 'Content-Type': 'application/json', ...(who === 'admin' ? { Authorization: 'Bearer owner' } : who ? { Authorization: 'Bearer ' + token(who) } : {}) }, body: body && JSON.stringify(body) })).status;
const commit = (who, writes) => call(who, 'POST', `projects/${P}/databases/(default)/documents:commit`, { writes });
const put = (who, path, data, stamp, must) => commit(who, [{ update: { name: `${ROOT}/${path}`, fields: fields(data) }, ...(stamp ? { updateTransforms: [{ fieldPath: stamp, setToServerValue: 'REQUEST_TIME' }] } : {}), ...(must === undefined ? {} : { currentDocument: { exists: must } }) }]);
const del = (who, path) => commit(who, [{ delete: `${ROOT}/${path}` }]);
const get = (who, path) => call(who, 'GET', `${ROOT}/${path}`);
let bad = 0;
const check = async (name, want, p) => { const s = await p, ok = (s === 200) === want && (s === 200 || s === 403); if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : `(${s})`); };
const link = (entry, more) => ({ title: 'MA101 notes', url: 'https://drive.google.com/drive/folders/abc?usp=sharing', course: 'MA101', note: '', createdBy: entry, createdByName: 'X', ...more });
(async () => {
  await check('creator adds a team member', true, put(CREATOR, 'resourceTeam/2026AIB1001', { name: 'Pal' }, 't'));
  await check('branch rep cannot add a team member', false, put(REP, 'resourceTeam/2026AIB1002', { name: 'X' }, 't'));
  await check('nobody adds themselves', false, put(OTHER, 'resourceTeam/2026AIB1002', { name: 'X' }, 't'));
  await check('a made-up entry number is refused', false, put(CREATOR, 'resourceTeam/hello', { name: 'X' }, 't'));
  await check('creator lists the team', true, get(CREATOR, 'resourceTeam'));
  await check('others cannot list the team', false, get(REP, 'resourceTeam'));
  await check('a member sees their own record', true, get(PAL, 'resourceTeam/2026AIB1001'));
  await check('but not somebody else\'s', false, get(OTHER, 'resourceTeam/2026AIB1001'));
  await check('creator shares', true, put(CREATOR, 'resources/a', link('2026AIB1099'), 'createdAt'));
  await check('branch rep shares', true, put(REP, 'resources/b', link('2026CSB1202'), 'createdAt'));
  await check('team member shares', true, put(PAL, 'resources/c', link('2026AIB1001', { url: 'https://docs.google.com/document/d/x/edit' }), 'createdAt'));
  await check('another student cannot share', false, put(OTHER, 'resources/d', link('2026AIB1002'), 'createdAt'));
  await check('signed out cannot share', false, put(null, 'resources/d', link('2026AIB1002'), 'createdAt'));
  await check('an outside account cannot share', false, put(OUT, 'resources/d', link('SOMEONE'), 'createdAt'));
  await check('an outside account cannot pose as an entry number', false, put('2026aib1099@example.com', 'resources/d', link('2026AIB1099'), 'createdAt'));
  await check('nobody shares in another name', false, put(REP, 'resources/d', link('2026AIB1099'), 'createdAt'));
  for (const u of ['https://example.com/x', 'http://drive.google.com/x', 'https://drive.google.com.evil.com/x', 'javascript:alert(1)//https://drive.google.com/x', 'https://drive.google.com/x" onclick="y'])
    await check('refused link ' + u, false, put(REP, 'resources/d', link('2026CSB1202', { url: u }), 'createdAt'));
  await check('no extra fields', false, put(REP, 'resources/d', link('2026CSB1202', { pin: true }), 'createdAt'));
  await check('the time is the server\'s', false, put(REP, 'resources/d', link('2026CSB1202', { createdAt: 'x' })));
  await check('a shared link cannot be edited', false, put(REP, 'resources/b', link('2026CSB1202', { title: 'Changed' }), 'createdAt'));
  await check('everyone reads the links, signed out too', true, get(null, 'resources'));
  await check('a rep cannot remove another\'s link', false, del(REP, 'resources/c'));
  await check('a rep removes their own', true, del(REP, 'resources/b'));
  await check('creator takes the member off', true, del(CREATOR, 'resourceTeam/2026AIB1001'));
  await check('who then can neither share', false, put(PAL, 'resources/d', link('2026AIB1001'), 'createdAt'));
  await check('nor remove', false, del(PAL, 'resources/c'));
  await check('creator removes any link', true, del(CREATOR, 'resources/c'));
  // the rest of the site, as before
  const change = (entry, branch) => ({ hide: null, show: { subject: 'MA101', scope: { type: 'branch', branch } }, note: '', createdBy: entry });
  await check('rep changes a class of their branch', true, put(REP, 'scheduleOverlay/a', change('2026CSB1202', 'CSE')));
  await check('but not of another branch', false, put(REP, 'scheduleOverlay/b', change('2026CSB1202', 'ME')));
  await check('a student cannot change classes', false, put(OTHER, 'scheduleOverlay/b', change('2026AIB1002', 'AIDE')));
  await check('everyone reads the changes', true, get(null, 'scheduleOverlay'));
  await check('Kaizen: own switch', true, put(OTHER, 'kaizenUsers/2026AIB1002', { on: true, t: 1 }));
  await check('Kaizen: not another\'s', false, put(OTHER, 'kaizenUsers/2026AIB1001', { on: true, t: 1 }));
  await check('Kaizen: private day stays private', false, get(REP, 'kaizenPrivate/2026AIB1002'));
  await check('anything else is closed', false, put(CREATOR, 'other/x', { a: 1 }));
  console.log(bad ? `${bad} FAILED` : 'ALL RULES PASSED'); process.exit(bad ? 1 : 0);
})();

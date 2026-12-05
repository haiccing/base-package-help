// help/annotate on an execution written for it: the runtime's view (the
// protocols loaded, its unique URI), its reads through exec.xpath (stand-ins
// answering as an XPathRequest does: the service state; the position, what
// it holds, where it ran through a link, filled as it is read: the real
// query's cases are mrepo-base-xpath's), the log kept.
import test from 'brittle'
import { annotate } from '../index.js'

// at: what the position's query answers, { found, stops, physical }
function execution ({ protocols, service = { state: 'started' }, at = { found: [] } }) {
  const logged = []
  const asked = []
  const xpath = async (uri, opts) => {
    asked.push([uri, opts])
    if (uri === 'runtime/service-state/*') {
      return { metadata: () => ({ logical: { mode: 'logical' } }), take: async () => (service ? [{ at: 'service-state/*[@offset=1]', kind: 'file', content: async () => ({ topic: '/runtime/service-state', offset: 1, headers: { valueType: 'haiccing/base-package-service/service-state' }, value: service }) }] : []) }
    }
    let taken = false
    return {
      metadata: () => ({ logical: { mode: opts?.mode }, physical: at.physical ?? { type: 'tree' } }),
      take: async n => { taken = true; return at.found.slice(0, n) },
      // (a query's stops are filled as it is read: none before the take)
      stopped: () => (taken ? at.stops ?? [] : [])
    }
  }
  return { logged, asked, xpath, runtime: { protocols, uri: 'local/host' }, log: (level, event, line) => logged.push([level, event, line]) }
}
const PROTOCOLS = {
  crud: { package: 'haiccing/base-package-crud', default: 'read', actions: { read: { uris: ['**'], description: 'The records at a URI, read.' }, create: { uris: ['**'], target: true, args: ['value', 'kind?'], description: 'A record added.' } } },
  service: { package: 'haiccing/base-package-service', actions: { start: { uris: ['.'], states: ['initialised'], description: 'The service started.' } } },
  haicc: { package: 'haiccing/base-package-haicc', actions: { goto: { uris: ['**'], command: true, description: 'A command run at a position.' } } },
  help: { package: 'haiccing/base-package-help', default: 'annotate', actions: { annotate: { uris: ['**'], args: ['command?', 'arguments?'], description: 'A command explained.' } } }
}
const lines = s => s.split('\n')
const NODE = { at: 'swarms', kind: 'node', variant: 'haiccing/base-package-swarm/swarm' }
const LINK = { at: 'rt', kind: 'node', variant: 'haiccing/base-package-runtime/link', shortcut: { at: 'rt', mrepo: 'local/rt' } }

test('annotate: a command explained where it would run, in words: what it does, the door here and now, its arguments, where it stands, what is offered there, the commands to run it and read more', async (t) => {
  const exec = execution({ protocols: PROTOCOLS, at: { found: [NODE] } })
  t.alike(lines(await annotate(exec, { uri: ['main', 'swarms'], args: ['crud/read'] })), [
    'crud/read swarms: The records at a URI, read.',
    'Taken here, now.',
    'Arguments: none.',
    'Where: swarms, in main of local/host, its service started; a node, haiccing/base-package-swarm/swarm.',
    'Offered here: crud (create, read), haicc (goto), help (annotate).',
    'To run it: crud/read swarms',
    'To read more: info/get haiccing/base-package-crud/read'
  ], 'a line each, in a fixed place: the command and what it does, the door, its arguments, where it stands, what is offered by name grouped by protocol, to run it, to read more')
  t.alike(exec.asked, [['runtime/service-state/*', undefined], [['main', 'swarms'], { mode: 'logical' }]], 'the service state and the position read through exec.xpath, the position as the command would read it: logically')
  t.is(lines(await annotate(exec, { uri: ['main', 'swarms'], args: ['crud'] }))[0], 'crud/read swarms: The records at a URI, read.', 'the protocol alone: its default action')
  t.is(lines(await annotate(exec, { uri: ['main', 'x'], args: ['crud/create', '{}'] }))[2], 'Arguments: value [kind].', 'the arguments its action names, an optional one in brackets')
  t.is(lines(await annotate(exec, { uri: ['main', 'x'], args: ['crud/read'], flags: { log: 'debug', layer: null, physical: false, batch: null, help: false } }))[5], 'To run it: crud/read x --flags log=debug', 'its other flags as written kept in the command to run it, the typed record\'s empty fields not')
  t.is(lines(await annotate(exec, { uri: ['main', 'x'], args: ['crud/create', 'a b'] }))[5], 'To run it: crud/create x "a b"', 'an argument with a space quoted, as typed')
  await annotate(exec, { uri: ['main', 'x'], args: ['crud/read'], flags: { physical: true } })
  t.alike(exec.asked.at(-1), [['main', 'x'], { mode: 'physical' }], '--flags physical: the position read as stored, the one switch')
  t.ok(exec.logged.some(([level, event]) => level === 'verbose' && event === 'annotated'), 'what it did, logged')
})

test('annotate: refused at the door, each reason; in a state; with no service', async (t) => {
  const exec = execution({ protocols: PROTOCOLS })
  const nope = lines(await annotate(exec, { uri: ['main', 'x'], args: ['nope/read'] }))
  t.alike([nope[1], nope[6]], ['Refused here: no protocol: nope (crud, haicc, help, service).', 'To read more: info/get'], 'a protocol not loaded here; to read more, the top')
  const update = lines(await annotate(exec, { uri: ['main', 'x'], args: ['crud/update'] }))
  t.alike([update[0], update[1], update[6]], ['crud/update x: nothing said of what it does here', 'Refused here: no action: crud update (create, read).', 'To read more: info/get haiccing/base-package-crud'], 'an action it does not offer: nothing it does; to read more, its protocol\'s page')
  t.is(lines(await annotate(exec, { uri: ['main', 'x'], args: ['service/start'] }))[1], 'Refused here: not offered: service start at x.', 'not offered at that URI')
  t.is(lines(await annotate(exec, { uri: ['main', '.'], args: ['service/start'] }))[1], 'Refused here: not now: service start (the service is started).', 'not in this state')
  const lacking = lines(await annotate(exec, { uri: ['main', 'x'], args: ['crud/create'] }))
  t.alike([lacking[1], lacking[2]], ['Refused here: missing argument: value.', 'Arguments: value [kind]; missing: value.'], 'an argument missing: refused, and said with its arguments')
  const none = execution({ protocols: PROTOCOLS, service: null })
  const free = lines(await annotate(none, { uri: ['main', '.'], args: ['service/start'] }))
  t.alike([free[1], free[3]], ['Taken here, now.', 'Where: ., in main of local/host, no service; nothing there.'], 'no service state (no record: no service, as the boot mrepo): no state to refuse it, said in where it stands')
})

test('annotate: what the position is, in words, each kind', async (t) => {
  const whereAt = async (found, uri = ['main', 'x'], physical) => lines(await annotate(execution({ protocols: PROTOCOLS, at: { found, physical } }), { uri, args: ['crud/read'] }))[3]
  t.is(await whereAt([NODE], ['main', 'swarms']), 'Where: swarms, in main of local/host, its service started; a node, haiccing/base-package-swarm/swarm.', 'a node: its variant\'s type')
  t.is(await whereAt([LINK], ['main', 'rt']), 'Where: rt, in main of local/host, its service started; a link to local/rt.', 'a link: where it leads (its shortcut before its variant)')
  t.is(await whereAt([{ at: '.', kind: 'node' }], ['main', '.']), 'Where: ., in main of local/host, its service started; the root of main.', 'the layer itself: its root')
  t.is(await whereAt([{ at: '.', kind: 'node' }], ['request', '.']), 'Where: ., in request of local/host, its service started; the root of request.', 'another layer\'s root')
  t.is(await whereAt([{ at: 'x', kind: 'folder' }]), 'Where: x, in main of local/host, its service started; a plain position.', 'a folder: a plain position')
  t.is(await whereAt([{ at: 'x', kind: 'file' }]), 'Where: x, in main of local/host, its service started; a file.', 'a file, where no topic is read')
  t.is(await whereAt([{ at: 'done/*[@offset=7]', kind: 'file' }], ['request', 'done/*'], { type: 'offset-files', topic: 'done' }), 'Where: done/*, in request of local/host, its service started; a record of done.', 'a topic read as its records: a record of it')
  t.is(await whereAt([{ at: '*[@offset=7]', kind: 'file' }], ['inbox', '*'], { type: 'offset-files', topic: '' }), 'Where: *, in inbox of local/host, its service started; a record of inbox.', 'a topic that is the layer itself: a record of the layer')
  t.is(await whereAt([{ at: 'x/a', kind: 'value', value: 1 }], ['main', 'x/a']), 'Where: x/a, in main of local/host, its service started; a value in a document.', 'a value in a document')
  t.is(await whereAt([]), 'Where: x, in main of local/host, its service started; nothing there.', 'nothing there')
  t.is(await whereAt(['a', 'b', 'c'].map(at => ({ at, kind: 'folder' })), ['main', '*']), 'Where: *, in main of local/host, its service started; 3 positions: a, b, c.', 'several: how many, each named (each described: stage 3)')
  t.is(await whereAt(['a', 'b', 'c', 'd', 'e', 'f'].map(at => ({ at, kind: 'folder' })), ['main', '*']), 'Where: *, in main of local/host, its service started; 5 positions or more: a, b, c, d, e.', 'the first few taken: or more')
})

test('annotate: what is offered, the door\'s rule: its layer, its patterns, a target where needed', async (t) => {
  const offeredAt = async (uri, flags) => lines(await annotate(execution({ protocols: PROTOCOLS }), { uri, args: ['crud/read'], flags }))[4]
  t.is(await offeredAt(['main', '.']), 'Offered here: crud (read), haicc (goto), help (annotate), service (start).', 'at the root: a target action not (crud/create), the root\'s own (service/start)')
  t.is(await offeredAt(['main', 'swarms', '.']), 'Offered here: crud (read), haicc (goto), help (annotate).', 'a position gone through, itself: a target action not, the root\'s own not')
  t.is(await offeredAt(['main', 'swarms', 'x']), 'Offered here: crud (create, read), haicc (goto), help (annotate).', 'a position gone through and one below it: a target there')
  t.is(await offeredAt(['request', 'done'], { layer: 'request' }), 'Offered here: crud (create, read), help (annotate).', 'another layer by its flag: a command that passes on (haicc/goto) not, main only')
  const where = lines(await annotate(execution({ protocols: PROTOCOLS }), { uri: ['request', 'done'], args: ['crud/read'], flags: { layer: 'request' } }))[3]
  t.is(where, 'Where: done, in request of local/host, its service started; nothing there.', 'where it stands: that layer')
})

test('annotate: through a link, said, not read across: where it leads, the command to ask there', async (t) => {
  const stop = { at: 'rt', rest: 'x', shortcut: { at: 'rt', mrepo: 'local/rt' } }
  const flagged = lines(await annotate(execution({ protocols: PROTOCOLS, at: { found: [], stops: [stop] } }), { uri: ['main', 'rt/x'], args: ['crud/read'] }))
  t.alike(flagged.slice(3), ['Where: rt/x, in main of local/host, its service started; rt is a link to local/rt.', 'To ask there: haicc rt crud/read x --flags help', 'To run it: crud/read rt/x', 'To read more: info/get haiccing/base-package-crud/read'], 'the flag\'s: no Offered here (that mrepo\'s offer not read), the command itself asked there with its flag (its stop read after the take)')
  const direct = lines(await annotate(execution({ protocols: PROTOCOLS, at: { found: [], stops: [stop] } }), { uri: ['main', 'rt/x'], args: [] }))
  t.alike(direct, ['Where: rt/x, in main of local/host, its service started; rt is a link to local/rt.', 'To ask there: haicc rt help x'], 'the direct form: ends there, nothing of this mrepo to read')
  const filtered = lines(await annotate(execution({ protocols: PROTOCOLS, at: { found: [], stops: [{ ...stop, rest: "x[@name='a b']" }] } }), { uri: ['main', "rt/x[@name='a b']"], args: [] }))
  t.is(filtered[1], 'To ask there: haicc rt help "x[@name=\'a b\']"', 'a rest with a space: quoted, a command to copy')
  const both = lines(await annotate(execution({ protocols: PROTOCOLS, at: { found: [NODE], stops: [stop] } }), { uri: ['main', '*/x'], args: [] }))
  t.alike([both[0], both[1], both.at(-2)], ['Where: */x, in main of local/host, its service started; a node, haiccing/base-package-swarm/swarm; rt is a link to local/rt.', 'Offered here:', 'To ask there: haicc rt help x'], 'found here and through a link both: both said, Offered here with them')
})

test('annotate with no command: the position described, each action offered there a line, its arguments as its config names them', async (t) => {
  const exec = execution({ protocols: PROTOCOLS, at: { found: [NODE] } })
  t.alike(lines(await annotate(exec, { uri: ['main', 'swarms'], args: [] })), [
    'Where: swarms, in main of local/host, its service started; a node, haiccing/base-package-swarm/swarm.',
    'Offered here:',
    '- crud/create value [kind]: A record added.',
    '- crud/read: The records at a URI, read.',
    '- haicc/goto: A command run at a position.',
    '- help/annotate [command] [arguments]: A command explained.',
    'To read more: info/get'
  ], 'where it stands, then a line an action, then where to read more')
  t.ok(exec.logged.some(([level, event, line]) => level === 'verbose' && event === 'annotated' && line === 'swarms: described, 4 offered.'), 'what it did, logged')
  const like = lines(await annotate(execution({ protocols: PROTOCOLS }), { uri: ['main', 'crud/read'], args: [] }))
  t.is(like[0], 'Where: crud/read, in main of local/host, its service started; nothing there.', 'a URI that reads like a command, no command after it: a position, described as one')
  t.alike(lines(await annotate(execution({ protocols: { info: { actions: { get: { uris: ['.'] } } } } }), { uri: ['main', 'x'], args: [] })).slice(1), ['Offered here: nothing.', 'To read more: info/get'], 'nothing offered: said')
})

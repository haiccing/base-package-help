// The package's protocol as it is mounted: its protocol.js, what a runtime
// loads through the dispatcher's /protocol entry (imported here directly:
// this test is itself run by the dispatcher), its config value by value,
// and each action run on a minimal execution: an mrepo's runtime view
// written for the test. No mrepo is built. Every action the config names
// must be run here: the last test fails when one was left out.
import test from '../../modules/node_modules/brittle/index.js'
import * as mounted from '../../protocol.js'

// An execution as an action sees it: its runtime's view (the protocols
// loaded, its unique URI), its reads through exec.xpath (stand-ins
// answering as an XPathRequest does: the service state; a position, a
// node), its log.
function execution (protocols, service = { state: 'started' }) {
  const xpath = async uri => (uri === 'runtime/service-state/*'
    ? { metadata: () => ({ logical: { mode: 'logical' } }), take: async () => (service ? [{ at: 'service-state/*[@offset=1]', kind: 'file', content: async () => ({ topic: '/runtime/service-state', offset: 1, headers: { valueType: 'haiccing/base-package-service/service-state' }, value: service }) }] : []) }
    : { metadata: () => ({ logical: { mode: 'logical' }, physical: { type: 'tree' } }), take: async () => [{ at: 'swarms', kind: 'node', variant: 'haiccing/base-package-swarm/swarm' }], stopped: () => [] })
  return { runtime: { protocols, uri: 'local/host' }, xpath, log: function (level, event, line) { (this.entries ??= []).push({ level, event, line }) } }
}
const ran = new Set()
// an action that wrote into the execution's log as it ran: every one must
const logged = new Set()
const act = async (name, exec, form) => {
  ran.add(name)
  const before = exec.entries?.length ?? 0
  try { return await mounted.actions.help[name](exec, form) } finally { if ((exec.entries?.length ?? 0) > before) logged.add(name) }
}

test('loaded as a runtime loads it: one protocol, help, its config and its actions', (t) => {
  t.alike(Object.keys(mounted.protocols), ['help'], 'the package provides the help protocol, and no other')
  t.alike(Object.keys(mounted.actions), ['help'])
  t.alike(Object.keys(mounted.actions.help).sort(), Object.keys(mounted.protocols.help.actions).sort(), 'a function for every action configured, and no other')
})

test('its config, value by value', (t) => {
  const cfg = mounted.protocols.help
  t.is(cfg.package, 'haiccing/base-package-help', 'the package that brings it')
  t.ok(cfg.description, 'its description')
  t.alike(Object.keys(cfg).sort(), ['actions', 'default', 'description', 'package'], 'nothing else: not behind a state')
  t.is(cfg.default, 'annotate', 'its default action: help alone is help/annotate')
  t.alike(Object.keys(cfg.actions), ['annotate'])
  t.alike(cfg.actions.annotate.uris, ['**'], 'annotate: wherever the command would run')
  t.alike(cfg.actions.annotate.args, ['command?', 'arguments?'], 'the command\'s <protocol>/<action>, then its arguments; none: the position described')
  t.ok(cfg.actions.annotate.description, 'its description')
  t.absent('states' in cfg.actions.annotate || 'target' in cfg.actions.annotate, 'no states, no target')
})

test('annotate: a command explained where it would run, in words, nothing of it executed', async (t) => {
  const protocols = { ...mounted.protocols, crud: { package: 'haiccing/base-package-crud', default: 'read', actions: { read: { uris: ['**'], description: 'The records at a URI, read.' } } } }
  const exec = execution(protocols)
  const a = await act('annotate', exec, { protocol: 'help', action: 'annotate', uri: ['main', 'swarms'], args: ['crud/read'] })
  t.alike(a.split('\n'), ['crud/read swarms: The records at a URI, read.', 'Taken here, now.', 'Arguments: none.', 'Where: swarms, in main of local/host, its service started; a node, haiccing/base-package-swarm/swarm.', 'Offered here: crud (read), help (annotate).', 'To run it: crud/read swarms', 'To read more: info/get haiccing/base-package-crud/read'], 'what it does, the door here and now, its arguments, where it stands, what is offered there, to run it, to read more: a line each, in words')
  t.is((await act('annotate', exec, { protocol: 'help', action: 'annotate', uri: ['main', 'x'], args: ['crud/update'] })).split('\n')[1], 'Refused here: no action: crud update (read).', 'refused: said why')
})

test('annotate with no command: the position described, each action offered there a line', async (t) => {
  const protocols = { ...mounted.protocols, crud: { package: 'haiccing/base-package-crud', default: 'read', actions: { read: { uris: ['**'], description: 'The records at a URI, read.' } } } }
  const d = await act('annotate', execution(protocols), { protocol: 'help', action: 'annotate', uri: ['main', 'swarms'], args: [] })
  t.alike(d.split('\n'), ['Where: swarms, in main of local/host, its service started; a node, haiccing/base-package-swarm/swarm.', 'Offered here:', '- crud/read: The records at a URI, read.', `- help/annotate [command] [arguments]: ${mounted.protocols.help.actions.annotate.description}`, 'To read more: info/get'], 'where it stands, a line an action offered, where to read more')
})

test('nothing forgotten: every action configured run here, each writing into the request\'s log', (t) => {
  t.alike([...ran].sort(), Object.keys(mounted.protocols.help.actions).sort(), 'every action run')
  t.alike([...logged].sort(), Object.keys(mounted.protocols.help.actions).sort(), 'each one logged as it ran')
})

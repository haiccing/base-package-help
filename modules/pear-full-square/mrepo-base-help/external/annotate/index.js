// annotate: help/annotate [<protocol>/<action> [<argument>...]] at a URI:
// a command explained where it would run, not executed; with no command,
// the position described (README.md beside it).
import { check, latestOf, asWritten, sorted, offers, modeOf, lineOf, joined, segmented, SERVICE_STATE } from 'mrepo-base-request'

// An argument's name in an action's config: `name`, or `name?` optional.
const named = a => ({ name: a.replace(/\?$/, ''), optional: a.endsWith('?') })
// An action's arguments as its config names them, an optional one in brackets.
const argsOf = cfg => (cfg?.args ?? []).map(named).map(a => (a.optional ? `[${a.name}]` : a.name))
// How many references are taken to say what a URI selects: one position is
// described; more are counted and named (each described: stage 3); the
// links met among them said (a link further along: not in stage 2).
const FEW = 5

// What a reference is, in words (`physical`: the query's physical side, a
// topic's when its records are read; not a tree: a topic, the layer itself
// where its name is empty).
function kindOf (ref, layer, physical) {
  if (ref.shortcut) return `a link to ${ref.shortcut.mrepo ?? 'an mrepo not recorded'}`
  if (ref.kind === 'node') return ref.variant ? `a node, ${ref.variant}` : `the root of ${layer}`
  if (ref.kind === 'folder') return 'a plain position'
  if (ref.kind === 'file') return physical && physical.type !== 'tree' ? `a record of ${physical.topic || layer}` : 'a file'
  return 'a value in a document'
}

// Where a URI stands, read as the command would read it (logically; as
// stored with --flags physical): its position, its layer, the mrepo by its
// unique URI, its service state; what is there, a few references taken,
// then where it ran through a link. -> { line, found, stops }
// log: its read in the XPath log (exec.xpath); annotate logs what it answered
async function whereOf (exec, uri, flags, service) {
  const layer = uri[0]
  const position = joined(uri.slice(1))
  const q = await exec.xpath(uri, { mode: modeOf(flags) })
  const found = await q.take(FEW)
  // (filled as the references are read: asked after the take)
  const stops = q.stopped()
  const physical = q.metadata?.()?.physical
  const what = []
  if (found.length === 1) what.push(kindOf(found[0], layer, physical))
  if (found.length > 1) what.push(`${found.length === FEW ? `${FEW} positions or more` : `${found.length} positions`}: ${found.map(r => r.at).join(', ')}`)
  for (const s of stops) what.push(`${s.at} is a link to ${s.shortcut?.mrepo ?? 'an mrepo not recorded'}`)
  if (!what.length) what.push('nothing there')
  const line = `Where: ${position}, in ${layer} of ${exec.runtime.uri}, ${service ? `its service ${service.state}` : 'no service'}; ${what.join('; ')}.`
  return { line, found, stops }
}

// What is offered at a URI: every loaded protocol's action whose config
// offers it, by the door's rule (offers). -> [[protocol, [action...]]...]
const offeredAt = (uri, flags, protocols) => Object.entries(protocols)
  .map(([p, cfg]) => [p, Object.entries(cfg.actions ?? {}).filter(([a, c]) => offers(c, { protocol: p, action: a, uri, flags }, protocols)).map(([a]) => a).sort()])
  .filter(([, as]) => as.length)
  .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))

// form: the help/annotate request, `--flags help` rewritten into it: its
// URI the command's, its arguments the command's <protocol>/<action> and
// arguments, its flags the others written with it; no arguments: the
// position.
// log: what it answered (annotated); its reads through exec.xpath (the
// service state, the position), in the XPath log
export async function annotate (exec, { uri = ['.'], args = [], flags = {} }) {
  const [first, ...given] = args
  const protocols = exec.runtime.protocols ?? {}
  const at = segmented(uri)
  // the flags as written (the typed record's fields that say something)
  const shown = sorted(flags).flags
  // the service state, its topic's latest (none: no service)
  const service = (await latestOf(exec, SERVICE_STATE))?.value ?? null
  const where = await whereOf(exec, at, flags, service)
  // through a link only: that mrepo's offer is not read from here
  const through = where.stops.length > 0 && where.found.length === 0
  const offered = through ? [] : offeredAt(at, flags, protocols)
  if (!first) {
    // no command: the position described, each action offered a line
    exec.log('verbose', 'annotated', `${joined(at.slice(1))}: described, ${offered.reduce((n, [, as]) => n + as.length, 0)} offered.`)
    const asks = where.stops.map(s => `To ask there: ${lineOf(['haicc', s.at, 'help', s.rest])}`)
    if (through) return [where.line, ...asks].join('\n')
    const each = offered.flatMap(([p, as]) => as.map(a => {
      const cfg = protocols[p].actions[a]
      return `- ${p}/${a}${argsOf(cfg).map(n => ` ${n}`).join('')}: ${cfg.description ?? 'nothing said of what it does'}`
    }))
    return [where.line, ...(each.length ? ['Offered here:', ...each] : ['Offered here: nothing.']), ...asks, 'To read more: info/get'].join('\n')
  }
  const [protocol, action = protocols[protocol]?.default ?? null] = first.split('/')
  const form = { protocol, action, uri: at, args: given, flags: shown }
  // the command as its writer would type it (mrepo-base-request's
  // asWritten: its URI at its layer, its flags as written)
  const command = asWritten(form, protocols)
  const cfg = action ? protocols[protocol]?.actions?.[action] ?? null : null
  // the door, here and now: the check a request from outside meets as it
  // executes
  const refused = action ? check(form, { service, protocols }, { state: true }) : `no action: ${protocol} has no default action`
  // its arguments: those its action names, against those given
  const names = (cfg?.args ?? []).map(named)
  const missing = names.filter((a, i) => !a.optional && i >= given.length).map(a => a.name)
  const extra = names.length || !cfg ? given.slice(names.length) : []
  const argued = names.length
    ? `${argsOf(cfg).join(' ')}${missing.length ? `; missing: ${missing.join(', ')}` : ''}${extra.length ? `; more than it names: ${extra.length}` : ''}`
    : (given.length && cfg ? `none named; given: ${given.length}` : 'none')
  // to read more: its page, its protocol's, or the top, by the package's
  // keyword in the info (its name, <org>/<package>)
  const pkg = protocols[protocol]?.package ?? null
  const more = cfg && pkg ? `info/get ${pkg}/${action}` : pkg ? `info/get ${pkg}` : 'info/get'
  // through a link: the command itself asked there, its flag with it
  const asks = where.stops.map(s => `To ask there: haicc ${s.at} ${asWritten({ ...form, uri: ['main', s.rest], flags: { ...shown, help: true } }, protocols)}`)
  exec.log('verbose', 'annotated', `${command}: ${refused ? `refused here, ${refused}` : 'taken here, now'}.`)
  const cap = s => s[0].toUpperCase() + s.slice(1)
  return [
    `${command}: ${cfg?.description ?? 'nothing said of what it does here'}`,
    `${cap(refused ? `refused here: ${refused}` : 'taken here, now')}.`,
    `Arguments: ${argued}.`,
    where.line,
    ...(through ? [] : [`Offered here: ${offered.length ? offered.map(([p, as]) => `${p} (${as.join(', ')})`).join(', ') : 'nothing'}.`]),
    ...asks,
    `To run it: ${command}`,
    `To read more: ${more}`
  ].join('\n')
}

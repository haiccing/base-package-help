# mrepo-base-help

The mrepo help protocol: a command explained where it would run, not executed; a position described.

`--flags help` on a command makes it `help/annotate` at the same URI
(`mrepo-base-request`, the flag `help`): answered by the mrepo the
command would have run in, here and now, nothing of it executed: what
it does, the door's answer, its arguments, where it stands and what is
offered there. `help/annotate <URI>` with no command describes the
position. Offered by `haiccing/base-package-help`.

## Links

- [external](external/)
- [test](test/)

## Commands

```
haicc . boot/deploy rt haiccing/base-package-runtime --flags help
haicc . help/annotate rt boot/deploy haiccing/base-package-runtime
haicc . help rt
haicc rt help .
```

## Design

- **Help is a rewrite** (the team, 2026-11-15): the command a help flag
  is on is not executed; it becomes `help/annotate` before the door,
  which checks that one; the command's own check is what `annotate`
  answers, as the door would say it as the command executes.
- **What it reads is what is there**: the protocols the runtime loaded,
  the service's state and the position (through `exec.xpath`, as the
  command would read it: logically, as stored with `--flags physical`),
  the mrepo's unique URI; what an action does, its config's
  description; what is offered at a URI, the door's own rule
  (`mrepo-base-request`'s `offers`); its page named, not read
  (`info/get <package>/<action>`, a command to copy). Deterministic: no
  agent in it (the human, 2026-12-02: "agreed, keep annotate
  deterministic").
- **One position** (stage 2, the context, 2026-12-03): several counted
  and named; through a link, said and the command to ask there given,
  nothing read across.
- **Short, natural language, a fixed place each**: what it does, the
  door's answer, the arguments, where it stands, what is offered there,
  the command to run it, where to read more; a line each, what the
  `haicc` command prints; the record as it is with `haicc --raw`.
  Nothing attached.

## Tests

- `brittle-bare test/*.test.js` (Bare installed): a command annotated on an execution written for it: taken, refused (not loaded, no such action, not offered there, not now, missing an argument), with no service; where it stands, each kind of position; what is offered by the door's rule; through a link; a position described with no command; each test by its name in [test/](test/).

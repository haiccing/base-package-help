# annotate

A command explained where it would run, not executed; with none, the position: where it stands, what is offered.

## Signature

`annotate(exec, { uri, args, flags })`: requested as `help/annotate
<URI> <protocol>/<action> [<argument>...]`, or made by `--flags help` on
the command itself; `help/annotate <URI>`, no command, describes the
position (typed `haicc . help <URI>`, or `haicc <position> help
[<URI>]`: the `haicc` command reads a first word as a position).

## Arguments

- `uri`: the command's URI, where it would run.
- `args`: the command's `<protocol>/<action>` (the protocol alone: its
  default action), then its own arguments; none: the position
  described.
- `flags`: the command's other flags, checked with it.

## Returns

What it says, in words, a line each in a fixed order: the command as
understood and what its action does (its config's description); the
door's answer here and now (`Taken here, now.`, or `Refused here:` and
why); the arguments its action names against those given; where it
stands (`Where: <position>, in <layer> of <mrepo>, <its service state,
or no service>; <what the position is>.`); what is offered there, by
name, grouped by protocol (`Offered here: boot (deploy, redeploy,
teardown), help (annotate), ...`); the command
to run it here (its flags as written); the command that reads its page
(`info/get haiccing/base-package-crud/read`, its package's keyword; an
action not there: its protocol's; a protocol not here: the top).
Nothing attached: what the `haicc` command prints; the record with
`--raw`.

```
boot/deploy rt haiccing/base-package-runtime: A child mrepo built from a target package at a position below main, ...
Taken here, now.
Arguments: package.
Where: rt, in main of local/boot, no service; nothing there.
Offered here: boot (deploy, redeploy, teardown), haici (feedback, read), help (annotate), ...
To run it: boot/deploy rt haiccing/base-package-runtime
To read more: info/get haiccing/base-package-boot/deploy
```

With no command, the position: where it stands and what it is, then
each action offered there, a line each, its arguments as its config
names them, then where to read more (`info/get`):

```
Where: rt, in main of local/boot, no service; a link to local/rt.
Offered here:
- boot/deploy package: ...
- boot/redeploy [package]: ...
- boot/teardown: ...
- help/annotate [command] [arguments]: ...
- ...
To read more: info/get
```

A URI that runs through a link (`haicc . help rt/x`) is the linked
mrepo's: said, not read across, nothing offered from here:

```
Where: rt/x, in main of local/boot, no service; rt is a link to local/rt.
To ask there: haicc rt help x
```

(the flag's answer: `To ask there: haicc rt <the command> --flags help`).

## Errors

None of its own (happy path): a URI the query refuses fails the
request, as the command would (a known issue).

## Design

- **The door as the command would meet it**: the request check
  (`mrepo-base-request`'s `check`) on the command, from outside, as it
  executes: the protocol loaded, the action configured, its
  URI one the action offers, the service's state (its topic's latest,
  read through `exec.xpath`; none: no service, no state to refuse it),
  what its config asks for given; the protocols the runtime loaded.
- **Nothing executed**: it reads, it writes nothing.
- **Deterministic**: its facts from code, no agent in it; no page read
  (what an action does is its config's description).
- **Where it stands**: the commands it answers are written from the
  root of the mrepo it runs in: typed after a link's position
  (`haicc host ...`), or with `haicc .`. The position, its layer, the
  mrepo by its unique URI (`exec.runtime.uri`) and its service state;
  what the position is, read as the command would read it
  (`exec.xpath`, logically; physically only with `--flags physical`,
  `base-docs-xpath`'s one switch): a node, its variant's type; a link
  to `<mrepo>`; a plain position (a folder); a record of `<topic>` (a
  topic read as its records); a file (where no topic is read); a value
  in a document; the root of `<layer>`; nothing there (a layer not
  there reads the same).
- **One position** (stage 2): a URI selecting several says how many and
  names the first few (each described: stage 3); one running through a
  link (the query's `stopped()`, read after the references are taken:
  the links met among the first few; one further along, not in stage 2)
  says where it leads and the command to ask there, nothing read
  across and nothing offered from here (the direct form ends there);
  found here and through a link both: both said, `Offered here` with
  them.
- **Offered there**: the door's own rule for a URI, written once in
  `mrepo-base-request` and used by the door and here: its layer (a
  command that passes on, `main` only), its patterns (`uris`), a target
  where the action needs one (`.` not); the door's order and messages
  unchanged. Every protocol loaded (no gate); the door's rule, not
  whether the action would do anything there (`boot/deploy` offered
  where a child is deployed already); the state said once, in the
  `Where` line, not an action at a time.
- **A URI that reads like a command** (`haicc . help crud/read`): with
  no command after it, it is a position, described as one.

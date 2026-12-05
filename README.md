# base-package-help

The help protocol: a command explained where it would run, not executed.

`--flags help` on any command makes it `help/annotate` at the same URI:
the mrepo the command would have run in answers, in words, what it
does, whether it is taken there and now, its arguments, where it
stands and what is offered there, the command to run it and where to
read more; nothing of the command is executed. `help/annotate <URI>`,
no command after it (`haicc . help <URI>`), describes the position:
what it is, what is offered there.

## Links

- [annotate](modules/pear-full-square/mrepo-base-help/external/annotate/)
- [howto](howto/)
- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Decided

- **Help where `info` is** (the human, 2026-12-02: "yes"; "So it has
  to be added everywhere. We will create a group package later, but for
  now this happen for every package."): in the runtime ring, every
  package that defines an mrepo listing it beside `info` and its `boot`
  hook activating it; a group package later names the ring once.
- **`annotate` deterministic** (the human, 2026-12-02: "agreed, keep
  annotate deterministic"): its facts from code, no agent in it.
- **A flag on whatever command, the whole context, in stages** (the
  human, 2026-12-02: "I thought to have help as a flag added to
  whatever command is issued, the help would give all the context
  information: command, position etc"; "And the implementation in
  stages. We an start with command and then build on it. It can become
  quite evolved with position and complex xpath etc"): built, the
  command (2026-12-02); the context (where it stands, what is
  offered there; decided 2026-12-03, below), then evolved positions (queries, links, layers). In
  those later stages, `help <URI>` as a direct command, no command
  after it, describes what the URI selects (the human, 2026-12-02: "we
  could keep help as direct command, e.g. for xpath query only: help
  swarms/swarm-1/node[@status=down]"; "yes, write it into the later
  stages").
- **Stage 2, the context** (the human, 2026-12-03: "agreed, go ahead",
  to the six put to them; on the opening review: "Otherwise accepted,
  please continue"):
  - **The flag's answer, two lines more**: where it stands (`Where:
    <position>, in <layer> of <mrepo>, <its service state, or no
    service>; <what the position is>.`) and what is offered there, by
    name, grouped by protocol (`Offered here: crud (create, delete,
    read), help (annotate), ...`). Each action's line and arguments in
    the direct form only: in every answer they would bury the command.
  - **The direct form**, `help/annotate <URI>` with no command (its
    `command` argument optional), typed `haicc . help <URI>` or `haicc
    <position> help [<URI>]` (the `haicc` command reads a first word as
    a position): where it stands and what the position is, then what
    is offered there, a line each (`- <protocol>/<action> <its
    arguments>: <its description>`), then where to read more. A URI
    that reads like a command (`haicc . help crud/read`) is a position
    there (nothing there, most often): the command is given after the
    URI.
  - **One position in this stage**: a URI selecting several says how
    many and names the first few (each described, stage 3). One running
    through a link: `<position> is a link to <mrepo>` in the `Where`
    line, no `Offered here` (that mrepo's offer is not read), and the
    command to ask there: `haicc <position> help <rest>` in the direct
    form, the command itself with its flag in the flag's
    (`haicc <position> <command> --flags help`); the direct form ends
    there, nothing of this mrepo to read. Found here and through a link
    both: both said, `Offered here` with them (it is left out only where
    the URI goes wholly through a link).
  - **What the position is, in words**, read as the command would read
    it (`exec.xpath`, logically; physically only with `--flags
    physical`, `base-docs-xpath`'s one switch): a node, its variant's
    type; a link to `<mrepo>`; a plain position (a folder); a record of
    `<topic>` (a topic read as its records); a file (where no topic is
    read: a plain tree, or physically); a value in a document; the root
    of `<layer>`; nothing there (a layer not there reads the same).
  - **Offered: the door's own rule for a URI**: its layer (a command
    that passes on, `main` only), its patterns (`uris`), a target where
    the action needs one (`.` not); written once in
    `mrepo-base-request`, the door and help both using it (the door's
    order and messages unchanged: the target said before the URI).
    Offered is the door's rule, not whether the action would do
    anything there (`boot/deploy` is offered where a child is deployed
    already). The service state said once, in the `Where` line; no "not
    now" mark an action.
  - **Happy path**: a URI the query refuses fails the help request, as
    the command would (a known issue, not handled in the action).
  - **Tested** in `annotate`'s module tests (every kind, a link, several,
    found and through a link both, a position gone through, the layer
    flag, no service, a target and a passing-on action in what is
    offered, the reading's mode, `stopped()` read after the take, a URI
    that reads like a command), this package's `mounted`, the how-to
    `annotate` (both forms, at the root, a link, a position with nothing
    there), the runtime's `deployed` test (fragments of the answer, a
    started service) and `core.sh` (a link, through a link, a child's
    root, the request layer's records).
- **Its answer in words**, no type of its own (structure only where
  something acts on it; nothing acts on its fields).

## Config

The `help` protocol's, in `protocol.js`; no state.

| action | offered at | arguments |
|---|---|---|
| `annotate`, the default | the command's URI (`**`) | the command's `<protocol>/<action>` (none: the position described), then its arguments |

## Package

- `protocol.js`: the `help` protocol, its config and its actions, from
  `mrepo-base-help`.
- `main.js`: the dispatcher, the bundle's main, generated.

# test/mounted/

The package's own test: its protocol as it is mounted, without an mrepo.

The package's `protocol.js` is what a runtime loads. It is loaded here
and checked: what it provides, its config, and its action run on a
minimal execution.

## What it checks

- **What it provides**: one protocol, `help`, with a function for every
  action configured and no other.
- **Its config, value by value**: the package that brings it;
  `annotate`, its default action, wherever the command would run, its
  arguments the command's, both optional; no state, no target.
- **`annotate`**: a command explained on an execution written for the
  test (its runtime's view and unique URI, its service state and the
  position through `exec.xpath`), in words: what it does, the door here
  and now, its arguments, where it stands, what is offered there, to
  run it, to read more; refused, said why. With no command, the
  position described, each action offered a line.
- **Nothing forgotten**: the last test fails when the config names an
  action that was not run here, or one that wrote nothing into the
  request's log as it ran.

## Not here

The help flag on a command in a running mrepo, and a position
described there: the runtime package's `deployed` test, the how-to
`annotate`, and the `haicc` command's end to end test (`core.sh`).

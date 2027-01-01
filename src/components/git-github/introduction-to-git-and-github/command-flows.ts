import type { Item, Kind, Panel, Scene } from "@/components/databricks/fundamentals/FlowPlayer";

/* The example of each lesson in module 1, as steps for FlowPlayer. Outputs come from a real run. */

const item = (id: string, text: string, kind: Kind = "plain"): Item => ({ id, text, kind });
const panel = (
  id: string,
  title: string,
  items: Item[],
  span: Panel["span"] = 6,
  empty?: string,
): Panel => ({ id, title, items, span, empty });
const fly = (from: string, to: string, text: string, kind: Kind, at?: number) => ({
  from,
  to,
  text,
  kind,
  at,
});

/* 1.2 */
const team = (remote: Item[], alice: Item[], bob: Item[], online: boolean) => [
  panel(
    "remote",
    online ? "Shared remote" : "Shared remote (offline)",
    remote,
    6,
    "no new commits",
  ),
  panel("alice", "Alice: local repository", alice, 3, "no new commits"),
  panel("bob", "Bob: local repository", bob, 3, "no new commits"),
];
const A = "A: fix extract";
const B = "B: add validate";
const offlineTeam: Scene = {
  eyebrow: "Watch the commits",
  title: "Commit offline, synchronize later",
  board: "etl-project",
  steps: [
    {
      label: "Offline",
      note: "The shared remote is not available. Alice and Bob each have a repository with the full history.",
      panels: team([], [], [], false),
    },
    {
      label: "Commit",
      note: "Alice and Bob each record a Git commit while offline.",
      panels: team([], [item("a", A, "sky")], [item("b", B, "amber")], false),
      flights: [fly("alice", "a", A, "sky"), fly("bob", "b", B, "amber")],
    },
    {
      label: "Alice pushes",
      note: "The connection is back. Alice sends her commit to the shared remote.",
      panels: team([item("ra", A, "sky")], [item("a", A, "sky")], [item("b", B, "amber")], true),
      flights: [fly("a", "ra", A, "sky")],
    },
    {
      label: "Bob integrates",
      note: "Bob first brings in Alice's commit, because the remote has work that he does not have. Then he sends the result.",
      panels: team(
        [item("ra", A, "sky"), item("rb", B, "amber")],
        [item("a", A, "sky")],
        [item("b", B, "amber"), item("ba", A, "sky")],
        true,
      ),
      flights: [fly("ra", "ba", A, "sky"), fly("b", "rb", B, "amber", 1.3)],
    },
    {
      label: "In sync",
      note: "Alice gets Bob's commit. The remote and both local repositories now have both commits.",
      panels: team(
        [item("ra", A, "sky"), item("rb", B, "amber")],
        [item("a", A, "sky"), item("ab", B, "amber")],
        [item("b", B, "amber"), item("ba", A, "sky")],
        true,
      ),
      flights: [fly("rb", "ab", B, "amber")],
    },
  ],
};

/* 1.3 */
const change = "Update pipeline.py";
const commitToPr: Scene = {
  eyebrow: "Watch the change",
  title: "From a local commit to a pull request",
  board: "one change, two tools",
  steps: [
    {
      label: "Edit",
      note: "You change pipeline.py on your computer. GitHub is not involved.",
      panels: [
        panel("git", "Git: your computer", [item("file", "pipeline.py (edited)", "amber")]),
        panel("hub", "GitHub", [], 6, "nothing yet"),
      ],
    },
    {
      label: "Commit",
      note: "Git records the change as a local commit. This works without an internet connection.",
      panels: [
        panel("git", "Git: your computer", [
          item("file", "pipeline.py"),
          item("c", `commit: ${change}`, "sky"),
        ]),
        panel("hub", "GitHub", [], 6, "nothing yet"),
      ],
      flights: [fly("file", "c", change, "sky")],
    },
    {
      label: "Push",
      note: "You push the commit. GitHub now hosts a copy of it.",
      panels: [
        panel("git", "Git: your computer", [
          item("file", "pipeline.py"),
          item("c", `commit: ${change}`, "sky"),
        ]),
        panel("hub", "GitHub", [item("h", `commit: ${change}`, "sky")]),
      ],
      flights: [fly("c", "h", change, "sky")],
    },
    {
      label: "Pull request",
      note: "You open a pull request. The commit is a Git object. The pull request exists only on GitHub.",
      panels: [
        panel("git", "Git: your computer", [
          item("file", "pipeline.py"),
          item("c", `commit: ${change}`, "sky"),
        ]),
        panel("hub", "GitHub", [
          item("h", `commit: ${change}`, "sky"),
          item("pr", "pull request: review", "violet"),
        ]),
      ],
      flights: [fly("h", "pr", change, "violet")],
    },
  ],
};

/* 1.4 */
const NAME = "user.name = Your Name";
const EMAIL = "user.email = YOUR_EMAIL";
const setIdentity: Scene = {
  eyebrow: "Watch the settings",
  title: "Store and check your identity",
  file: "Terminal",
  board: "Git on your computer",
  code: [
    "git --version",
    'git config --global user.name ⟦name:"Your Name"⟧',
    'git config --global user.email ⟦email:"YOUR_EMAIL"⟧',
    "git config --global user.name",
    "git config --global user.email",
  ],
  steps: [
    {
      label: "Verify",
      note: "Git prints its version, so it is installed. Your number can be different.",
      active: [0],
      panels: [
        panel("config", "Global configuration", [], 6, "no identity"),
        panel("next", "Next commit: author", [], 6, "unknown"),
      ],
      out: ["git version 2.49.0"],
    },
    {
      label: "Name",
      note: "The author name goes in your global configuration. Git prints nothing when this works.",
      active: [1],
      panels: [
        panel("config", "Global configuration", [item("cn", NAME, "sky")]),
        panel("next", "Next commit: author", [item("nn", "Your Name", "sky")]),
      ],
      flights: [fly("name", "cn", "Your Name", "sky"), fly("cn", "nn", "Your Name", "sky", 1.2)],
    },
    {
      label: "Email",
      note: "The author email goes in the same place.",
      active: [2],
      panels: [
        panel("config", "Global configuration", [
          item("cn", NAME, "sky"),
          item("ce", EMAIL, "amber"),
        ]),
        panel("next", "Next commit: author", [
          item("nn", "Your Name", "sky"),
          item("ne", "YOUR_EMAIL", "amber"),
        ]),
      ],
      flights: [
        fly("email", "ce", "YOUR_EMAIL", "amber"),
        fly("ce", "ne", "YOUR_EMAIL", "amber", 1.2),
      ],
    },
    {
      label: "Check",
      note: "Without a value, the same commands read the settings back.",
      active: [3, 4],
      panels: [
        panel("config", "Global configuration", [
          item("cn", NAME, "sky"),
          item("ce", EMAIL, "amber"),
        ]),
        panel("next", "Next commit: author", [
          item("nn", "Your Name", "sky"),
          item("ne", "YOUR_EMAIL", "amber"),
        ]),
      ],
      flights: [fly("cn", "out0", "Your Name", "sky"), fly("ce", "out1", "YOUR_EMAIL", "amber")],
      out: ["Your Name", "YOUR_EMAIL"],
    },
  ],
};

/* 1.5 */
const internals = [
  item("objects", "objects/  snapshots and history data", "amber"),
  item("refs", "refs/     references to commits", "mint"),
  item("head", "HEAD      current reference", "sky"),
  item("cfg", "config    repository settings", "violet"),
];
const initRepository: Scene = {
  eyebrow: "Watch the folder",
  title: "A folder becomes a repository",
  file: "Terminal",
  board: "git-foundations-lab",
  code: [
    "mkdir git-foundations-lab",
    "cd git-foundations-lab",
    "⟦init:git init⟧",
    "ls -a",
    "git status",
  ],
  steps: [
    {
      label: "New folder",
      note: "You create an empty folder and go into it. Git does not track anything here yet.",
      active: [0, 1],
      panels: [
        panel("tree", "Project folder", [], 6, "empty"),
        panel("git", ".git", [], 6, "does not exist"),
      ],
    },
    {
      label: "git init",
      note: "Git creates the .git directory with its internal information.",
      active: [2],
      panels: [
        panel("tree", "Project folder", [item("dir", ".git/", "amber")]),
        panel("git", "Inside .git (main entries)", internals),
      ],
      flights: [
        fly("init", "dir", ".git/", "amber"),
        ...internals.map(({ id, kind }, i) =>
          fly("dir", id, id === "cfg" ? "config" : id, kind, 1 + i * 0.15),
        ),
      ],
      out: ["Initialized empty Git repository"],
    },
    {
      label: "List",
      note: "The name .git starts with a dot, so it is hidden. The -a option shows it.",
      active: [3],
      panels: [
        panel("tree", "Project folder", [item("dir", ".git/", "amber")]),
        panel("git", "Inside .git (main entries)", internals),
      ],
      flights: [fly("dir", "out2", ".git", "amber")],
      out: [".", "..", ".git"],
    },
    {
      label: "Status",
      note: "Git recognizes the repository. No commit exists until you create one.",
      active: [4],
      panels: [
        panel("tree", "Project folder", [item("dir", ".git/", "amber")]),
        panel("git", "Inside .git (main entries)", internals),
      ],
      flights: [fly("head", "out0", "main", "sky")],
      out: ["On branch main", "No commits yet"],
    },
  ],
};

/* 1.6 */
const README = item("readme", "README.md", "sky");
const PIPE = item("pipe", "pipeline.py", "amber");
const stageAndCommit: Scene = {
  eyebrow: "Watch the files",
  title: "Record one file and leave the other",
  file: "Terminal",
  board: "git-foundations-lab",
  code: [
    'printf "Training project\\n" > ⟦w1:README.md⟧',
    'printf "print(123)\\n" > ⟦w2:pipeline.py⟧',
    "git add README.md",
    "git status",
    'git commit -m "docs: add project README"',
    "git status",
  ],
  steps: [
    {
      label: "Create",
      note: "Both new files are in the working tree only.",
      active: [0, 1],
      panels: [
        panel("work", "Working tree", [README, PIPE]),
        panel("index", "Staging area", [], 6, "empty"),
        panel("repo", "Repository", [], 6, "no commits"),
      ],
      flights: [fly("w1", "readme", "README.md", "sky"), fly("w2", "pipe", "pipeline.py", "amber")],
    },
    {
      label: "Stage",
      note: "git add copies README.md to the staging area. You did not select pipeline.py.",
      active: [2],
      panels: [
        panel("work", "Working tree", [README, PIPE]),
        panel("index", "Staging area", [item("staged", "README.md", "mint")]),
        panel("repo", "Repository", [], 6, "no commits"),
      ],
      flights: [fly("readme", "staged", "README.md", "mint")],
    },
    {
      label: "Inspect",
      note: "Git lists the staged file and the untracked file separately.",
      active: [3],
      panels: [
        panel("work", "Working tree", [README, PIPE]),
        panel("index", "Staging area", [item("staged", "README.md", "mint")]),
        panel("repo", "Repository", [], 6, "no commits"),
      ],
      flights: [
        fly("staged", "out1", "README.md", "mint"),
        fly("pipe", "out3", "pipeline.py", "amber"),
      ],
      out: [
        "Changes to be committed:",
        "    new file:   README.md",
        "Untracked files:",
        "    pipeline.py",
      ],
    },
    {
      label: "Commit",
      note: "The commit records the staging area. It contains README.md and not pipeline.py.",
      active: [4],
      panels: [
        panel("work", "Working tree", [README, PIPE]),
        panel("index", "Staging area", [item("staged", "README.md")]),
        panel("repo", "Repository", [item("c", "2121dda docs: add project README", "violet")]),
      ],
      flights: [fly("staged", "c", "README.md", "violet")],
      out: ["[main (root-commit) 2121dda]", "1 file changed, 1 insertion(+)"],
    },
    {
      label: "Inspect again",
      note: "README.md is now the same in all three places. Only pipeline.py is left to report.",
      active: [5],
      panels: [
        panel("work", "Working tree", [README, PIPE]),
        panel("index", "Staging area", [item("staged", "README.md")]),
        panel("repo", "Repository", [item("c", "2121dda docs: add project README", "violet")]),
      ],
      flights: [fly("pipe", "out1", "pipeline.py", "amber")],
      out: ["Untracked files:", "    pipeline.py"],
    },
  ],
};

/* 1.7 */
const places = (work: Item, index?: Item, commit?: Item) => [
  panel("work", "Working tree", [work]),
  panel("index", "Index", index ? [index] : [], 6, "no lifecycle.py"),
  panel("commit", "Current commit", commit ? [commit] : [], 6, "no lifecycle.py"),
];
const V = ["print(1)", "print(1) print(2)", "print(1) print(2) print(3)"];
const fileStates: Scene = {
  eyebrow: "Watch the status",
  title: "One file through every state",
  file: "Terminal",
  board: "lifecycle.py in three places",
  code: [
    'printf "print(1)\\n" > lifecycle.py',
    "git add lifecycle.py",
    'git commit -m "feat: add lifecycle example"',
    'printf "print(2)\\n" >> lifecycle.py',
    "git add lifecycle.py",
    'printf "print(3)\\n" >> lifecycle.py',
    "git status --short",
  ],
  steps: [
    {
      label: "Untracked",
      note: "The file is only in the working tree. Git shows two question marks.",
      active: [0, 6],
      panels: places(item("w", V[0], "rose")),
      flights: [fly("w", "out0", "??", "rose")],
      out: ["?? lifecycle.py"],
    },
    {
      label: "Staged",
      note: "The index has the new file. The first column shows A, for added.",
      active: [1, 6],
      panels: places(item("w", V[0]), item("i", V[0], "mint")),
      flights: [fly("w", "i", V[0], "mint"), fly("i", "out0", "A", "mint", 1.2)],
      out: ["A  lifecycle.py"],
    },
    {
      label: "Committed",
      note: "All three places match. The file is clean, so the status does not list it.",
      active: [2, 6],
      panels: places(item("w", V[0]), item("i", V[0]), item("c", V[0], "violet")),
      flights: [fly("i", "c", V[0], "violet")],
      out: ["(lifecycle.py is not listed)"],
    },
    {
      label: "Modified",
      note: "The working tree differs from the index. The second column shows M, for modified.",
      active: [3, 6],
      panels: places(item("w", V[1], "amber"), item("i", V[0]), item("c", V[0])),
      flights: [fly("w", "out0", "M", "amber")],
      out: [" M lifecycle.py"],
    },
    {
      label: "Both",
      note: "You stage print(2), then add print(3). The index differs from the commit, and the working tree differs from the index.",
      active: [4, 5, 6],
      panels: places(item("w", V[2], "amber"), item("i", V[1], "mint"), item("c", V[0])),
      flights: [
        fly("w", "i", V[1], "mint"),
        fly("i", "out0", "M", "mint", 1.2),
        fly("w", "out0", "M", "amber", 1.5),
      ],
      out: ["MM lifecycle.py"],
    },
  ],
};

/* 1.8 */
const TREE = item("tree", "tree 6d9dba8", "sky");
const PARENT = item("parent", "parent 2121dda", "violet");
const META = item("meta", "metadata", "amber");
const graph = (second: boolean) =>
  panel("graph", "History (main points to the last commit)", [
    item("c1", "2121dda docs: add project README", second ? "plain" : "mint"),
    ...(second ? [item("c2", "b28b8e7 feat: add lifecycle example", "mint" as Kind)] : []),
  ]);
const commitObject: Scene = {
  eyebrow: "Watch the commit",
  title: "How Git builds a commit",
  board: "git commit",
  steps: [
    {
      label: "Tree",
      note: "Git creates a tree that represents the staged project snapshot.",
      panels: [
        panel(
          "staged",
          "Staging area",
          [item("s1", "README.md"), item("s2", "lifecycle.py", "sky")],
          3,
        ),
        panel("object", "Commit object", [TREE], 3),
        panel("hash", "Object ID", [], 6, "not calculated"),
        graph(false),
      ],
      flights: [fly("s1", "tree", "README.md", "sky"), fly("s2", "tree", "lifecycle.py", "sky")],
    },
    {
      label: "Parent and metadata",
      note: "The commit object refers to the tree and to the parent commit. It also has the author, the time and the message.",
      panels: [
        panel("staged", "Staging area", [item("s1", "README.md"), item("s2", "lifecycle.py")], 3),
        panel("object", "Commit object", [TREE, PARENT, META], 3),
        panel("hash", "Object ID", [], 6, "not calculated"),
        graph(false),
      ],
      flights: [fly("c1", "parent", "2121dda", "violet")],
    },
    {
      label: "Hash",
      note: "Git calculates the ID from the contents of the commit object.",
      panels: [
        panel("staged", "Staging area", [item("s1", "README.md"), item("s2", "lifecycle.py")], 3),
        panel("object", "Commit object", [TREE, PARENT, META], 3),
        panel("hash", "Object ID", [item("id", "b28b8e76d59c9ea40e80...", "mint")]),
        graph(false),
      ],
      flights: [
        fly("tree", "id", "tree", "sky"),
        fly("parent", "id", "parent", "violet"),
        fly("meta", "id", "metadata", "amber"),
      ],
    },
    {
      label: "Branch moves",
      note: "The branch advances to the new commit. The history is a chain of linked commits.",
      panels: [
        panel("staged", "Staging area", [item("s1", "README.md"), item("s2", "lifecycle.py")], 3),
        panel("object", "Commit object", [TREE, PARENT, META], 3),
        panel("hash", "Object ID", [item("id", "b28b8e76d59c9ea40e80...", "mint")]),
        graph(true),
      ],
      flights: [fly("id", "c2", "b28b8e7", "mint")],
    },
  ],
};

export const COMMAND_FLOWS = {
  "offline-team": offlineTeam,
  "commit-to-pr": commitToPr,
  "set-identity": setIdentity,
  "init-repository": initRepository,
  "stage-and-commit": stageAndCommit,
  "file-states": fileStates,
  "commit-object": commitObject,
};

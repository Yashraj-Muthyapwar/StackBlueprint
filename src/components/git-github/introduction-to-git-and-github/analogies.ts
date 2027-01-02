import type { Frame, PairScene, Place, Token } from "./PairFlow";

/* The analogy of each lesson in module 1, as data for PairFlow. */

const frame = (places: Place[], tokens: Token[], says: string): Frame => ({ places, tokens, says });
const place = (icon: Place["icon"], x: number, y: number, label: string, off = false): Place => ({
  icon,
  x,
  y,
  label,
  off,
});
const card = (
  id: string,
  x: number,
  y: number,
  text: string,
  tone: Token["tone"],
  from?: Token["from"],
): Token => ({ id, x, y, text, tone, from });
const sheet = (id: string, x: number, y: number, text: string, tone: Token["tone"]): Token => ({
  ...card(id, x, y, text, tone),
  kind: "sheet",
});

/* 1.2 */
const readers = (label: string, top: string, off = false) => [
  place("library", 158, 62, top, off),
  place("person", 62, 138, `Alice${label}`),
  place("person", 254, 138, `Bob${label}`),
];
const laptops = (label: string, icon: "server" | "cloud", top: string, off = false) => [
  place(icon, 158, 62, top, off),
  place("laptop", 62, 138, `Alice: ${label}`),
  place("laptop", 254, 138, `Bob: ${label}`),
];
const library: PairScene = {
  title: "One catalogue or many copies",
  left: "Library",
  right: "Version control",
  steps: [
    {
      label: "Centralized",
      note: "The master catalogue is in one building. Alice must reach it to record her entry.",
      left: frame(
        readers("", "Master catalogue"),
        [card("a", 212, 62, "A", "sky", [62, 92])],
        "Alice records at the building",
      ),
      right: frame(
        laptops("working copy", "server", "Central history"),
        [card("a", 212, 62, "A", "sky", [62, 92])],
        "The server records the revision",
      ),
    },
    {
      label: "Server down",
      note: "The building is closed. Nobody can add to the master catalogue.",
      left: frame(
        readers("", "Closed", true),
        [card("a", 212, 62, "A", "plain"), card("b", 254, 92, "B waits", "rose")],
        "Bob cannot record his entry",
      ),
      right: frame(
        laptops("working copy", "server", "Unavailable", true),
        [card("a", 212, 62, "A", "plain"), card("b", 254, 92, "B waits", "rose")],
        "Central commits are blocked",
      ),
    },
    {
      label: "Distributed",
      note: "Now each person has a copy of the catalogue. Both can record while the shared place is closed.",
      left: frame(
        readers(": own copy", "Closed", true),
        [card("a", 62, 92, "A", "sky"), card("b", 254, 92, "B", "amber")],
        "Both record in their own copy",
      ),
      right: frame(
        laptops("full clone", "cloud", "Remote offline", true),
        [card("a", 62, 92, "A", "sky"), card("b", 254, 92, "B", "amber")],
        "Both commit locally",
      ),
    },
    {
      label: "Synchronize",
      note: "Later they exchange their entries. Every copy then holds both.",
      left: frame(
        readers(": own copy", "Shared catalogue"),
        [
          card("a", 212, 52, "A", "sky"),
          card("b", 212, 76, "B", "amber"),
          card("a1", 46, 92, "A", "sky"),
          card("b1", 78, 92, "B", "amber", [212, 76]),
          card("a2", 238, 104, "A", "sky", [212, 52]),
          card("b2", 270, 104, "B", "amber"),
        ],
        "Every copy has both entries",
      ),
      right: frame(
        laptops("full clone", "cloud", "Shared remote"),
        [
          card("a", 212, 52, "A", "sky"),
          card("b", 212, 76, "B", "amber"),
          card("a1", 46, 92, "A", "sky"),
          card("b1", 78, 92, "B", "amber", [212, 76]),
          card("a2", 238, 104, "A", "sky", [212, 52]),
          card("b2", 270, 104, "B", "amber"),
        ],
        "Every repository has both commits",
      ),
    },
  ],
};

/* 1.3 */
const desks = [
  place("notebook", 70, 112, "Your notebook"),
  place("team", 236, 112, "Shared workspace"),
];
const hosts = [place("laptop", 70, 112, "Git: your computer"), place("cloud", 236, 112, "GitHub")];
const notebook: PairScene = {
  title: "A notebook and a shared workspace",
  left: "At work",
  right: "In your project",
  steps: [
    {
      label: "Record",
      note: "You write a page in your own notebook. Nobody else is needed for this.",
      left: frame(desks, [card("p", 70, 68, "page", "sky")], "You record your work"),
      right: frame(hosts, [card("p", 70, 68, "commit", "sky")], "Git creates a local commit"),
    },
    {
      label: "Share",
      note: "You bring the page to the shared workspace. Your notebook still has it.",
      left: frame(
        desks,
        [card("p", 70, 68, "page", "sky"), card("q", 236, 68, "page", "sky", [70, 68])],
        "Teammates can read it",
      ),
      right: frame(
        hosts,
        [card("p", 70, 68, "commit", "sky"), card("q", 236, 68, "commit", "sky", [70, 68])],
        "You push the commit",
      ),
    },
    {
      label: "Discuss",
      note: "The workspace adds what a notebook cannot do: a place to discuss and approve the work.",
      left: frame(
        desks,
        [
          card("p", 70, 68, "page", "sky"),
          card("q", 236, 68, "page", "sky", [70, 68]),
          card("r", 236, 46, "approved", "mint"),
        ],
        "The team approves the page",
      ),
      right: frame(
        hosts,
        [
          card("p", 70, 68, "commit", "sky"),
          card("q", 236, 68, "commit", "sky", [70, 68]),
          card("r", 236, 46, "pull request", "mint"),
        ],
        "A pull request reviews the change",
      ),
    },
    {
      label: "Fetch",
      note: "A teammate also shared work. You take a copy of it back.",
      left: frame(
        desks,
        [
          card("p", 70, 68, "page", "sky"),
          card("t", 70, 46, "Ben's page", "amber", [236, 46]),
          card("q", 236, 68, "page", "sky", [70, 68]),
          card("r", 236, 46, "Ben's page", "amber"),
        ],
        "You copy Ben's page",
      ),
      right: frame(
        hosts,
        [
          card("p", 70, 68, "commit", "sky"),
          card("t", 70, 46, "Ben's commit", "amber", [236, 46]),
          card("q", 236, 68, "commit", "sky", [70, 68]),
          card("r", 236, 46, "Ben's commit", "amber"),
        ],
        "git fetch brings Ben's commit",
      ),
    },
  ],
};

/* 1.4 */
const camera: PairScene = {
  title: "Set up the camera before the photo",
  left: "Camera",
  right: "Git",
  steps: [
    {
      label: "Install",
      note: "You get the tool and check that it works.",
      left: frame([place("camera", 80, 112, "New camera")], [], "The camera turns on"),
      right: frame(
        [place("laptop", 80, 112, "Your computer")],
        [card("v", 80, 108, "git", "sky")],
        "git --version prints a version",
      ),
    },
    {
      label: "Configure",
      note: "You set the name once, before you take a picture.",
      left: frame(
        [place("camera", 80, 112, "Camera")],
        [card("n", 80, 68, "Your Name", "amber")],
        "The photographer name is set",
      ),
      right: frame(
        [place("laptop", 80, 112, "Global config")],
        [card("v", 80, 108, "git", "sky"), card("n", 80, 68, "Name + email", "amber")],
        "git config stores your identity",
      ),
    },
    {
      label: "Use",
      note: "Every new picture now carries the name. Older pictures do not change.",
      left: frame(
        [place("camera", 80, 112, "Camera"), place("album", 236, 112, "Photos")],
        [
          card("n", 80, 68, "Your Name", "amber"),
          sheet("p", 236, 106, "1", "sky"),
          card("m", 236, 68, "Your Name", "amber", [80, 68]),
        ],
        "The photo carries the name",
      ),
      right: frame(
        [place("laptop", 80, 112, "Global config"), place("cabinet", 236, 112, "Repository")],
        [
          card("v", 80, 108, "git", "sky"),
          card("n", 80, 68, "Name + email", "amber"),
          card("p", 236, 112, "commit", "sky"),
          card("m", 236, 68, "Name + email", "amber", [80, 68]),
        ],
        "The commit carries the identity",
      ),
    },
  ],
};

/* 1.5 */
const cabinet: PairScene = {
  title: "The desk and the filing cabinet",
  left: "Office",
  right: "Project folder",
  steps: [
    {
      label: "Files only",
      note: "A folder alone contains the current files. It has no history.",
      left: frame(
        [place("desk", 80, 118, "Desk")],
        [sheet("a", 64, 109, "1", "sky"), sheet("b", 96, 109, "2", "violet")],
        "Papers, but no records",
      ),
      right: frame(
        [place("folder", 80, 118, "Working tree")],
        [card("a", 80, 112, "README.md", "sky"), card("b", 80, 131, "pipeline.py", "violet")],
        "Files, but no history",
      ),
    },
    {
      label: "git init",
      note: "You put a filing cabinet next to the desk. It is still empty: no commit exists yet.",
      left: frame(
        [place("desk", 80, 118, "Desk"), place("cabinet", 236, 118, "Filing cabinet")],
        [sheet("a", 64, 109, "1", "sky"), sheet("b", 96, 109, "2", "violet")],
        "The cabinet is ready",
      ),
      right: frame(
        [place("folder", 80, 118, "Working tree"), place("cabinet", 236, 118, ".git")],
        [card("a", 80, 112, "README.md", "sky"), card("b", 80, 131, "pipeline.py", "violet")],
        "Git creates the .git directory",
      ),
    },
    {
      label: "History",
      note: "When you record versions, they go in the cabinet. The papers stay on the desk.",
      left: frame(
        [place("desk", 80, 118, "Desk"), place("cabinet", 236, 118, "Filing cabinet")],
        [
          sheet("a", 64, 109, "1", "sky"),
          sheet("b", 96, 109, "2", "violet"),
          card("h", 236, 78, "records", "mint"),
        ],
        "The cabinet holds the records",
      ),
      right: frame(
        [place("folder", 80, 118, "Working tree"), place("cabinet", 236, 118, ".git")],
        [
          card("a", 80, 112, "README.md", "sky"),
          card("b", 80, 131, "pipeline.py", "violet"),
          card("h", 236, 78, "commits", "mint"),
        ],
        ".git holds the commits",
      ),
    },
  ],
};

/* 1.6 and 1.7 use the same three places. */
const office = [
  place("desk", 56, 122, "Desk"),
  place("tray", 158, 122, "Filing tray"),
  place("cabinet", 260, 122, "Archive"),
];
const areas = [
  place("laptop", 56, 122, "Working tree"),
  place("tray", 158, 122, "Staging area"),
  place("cabinet", 260, 122, "Repository"),
];

const tray: PairScene = {
  title: "Desk, tray and archive",
  left: "Office",
  right: "Git",
  steps: [
    {
      label: "Edit",
      note: "Two drafts are on the desk. Only one of them is ready.",
      left: frame(
        office,
        [card("a", 56, 82, "correction", "sky"), card("b", 56, 60, "unfinished", "rose")],
        "Two drafts on the desk",
      ),
      right: frame(
        areas,
        [card("a", 56, 82, "correction", "sky"), card("b", 56, 60, "unfinished", "rose")],
        "Two edits in the working tree",
      ),
    },
    {
      label: "Select",
      note: "You select the finished one for filing. Git copies the version, so the file also stays in your folder.",
      left: frame(
        office,
        [card("a", 158, 82, "correction", "sky"), card("b", 56, 60, "unfinished", "rose")],
        "One document in the tray",
      ),
      right: frame(
        areas,
        [
          card("a0", 56, 82, "correction", "plain"),
          card("a", 158, 82, "correction", "sky"),
          card("b", 56, 60, "unfinished", "rose"),
        ],
        "git add stages the correction",
      ),
    },
    {
      label: "File",
      note: "The archive records what is in the tray. The unfinished draft stays on the desk.",
      left: frame(
        office,
        [card("a", 260, 82, "correction", "mint"), card("b", 56, 60, "unfinished", "rose")],
        "The archive has the document",
      ),
      right: frame(
        areas,
        [
          card("a0", 56, 82, "correction", "plain"),
          card("a", 260, 82, "correction", "mint"),
          card("b", 56, 60, "unfinished", "rose"),
        ],
        "git commit records the snapshot",
      ),
    },
  ],
};

const register: PairScene = {
  title: "Follow one document",
  left: "Office",
  right: "Git",
  steps: [
    {
      label: "Untracked",
      note: "A new document is unregistered. The office does not know it yet.",
      left: frame(office, [sheet("d1", 56, 112, "1", "rose")], "On the desk, not registered"),
      right: frame(areas, [card("d1", 56, 118, "v1", "rose")], "??  untracked"),
    },
    {
      label: "Staged",
      note: "You register the document and put it in the filing tray.",
      left: frame(office, [sheet("d1", 158, 112, "1", "mint")], "In the filing tray"),
      right: frame(
        areas,
        [card("w", 56, 118, "v1", "plain"), card("d1", 158, 112, "v1", "mint")],
        "A   staged new file",
      ),
    },
    {
      label: "Committed",
      note: "The document enters the archive. In Git, all three places now match, so the file is clean.",
      left: frame(office, [sheet("d1", 260, 104, "1", "sky")], "In the archive"),
      right: frame(
        areas,
        [
          card("w", 56, 118, "v1", "plain"),
          card("d1", 158, 112, "v1", "plain"),
          card("c", 260, 84, "v1", "sky", [158, 112]),
        ],
        "(no status line) clean",
      ),
    },
    {
      label: "Modified",
      note: "A later edit is on your desk. The tray and the archive do not have it.",
      left: frame(
        office,
        [sheet("d1", 260, 104, "1", "sky"), sheet("d2", 56, 112, "2", "amber")],
        "A new edit on the desk",
      ),
      right: frame(
        areas,
        [
          card("w", 56, 118, "v2", "amber"),
          card("d1", 158, 112, "v1", "plain"),
          card("c", 260, 84, "v1", "sky"),
        ],
        " M  modified, not staged",
      ),
    },
    {
      label: "Both",
      note: "You put version 2 in the tray, then edit again. One file now has a staged and an unstaged change.",
      left: frame(
        office,
        [
          sheet("d1", 260, 104, "1", "sky"),
          sheet("d2", 158, 112, "2", "mint"),
          sheet("d3", 56, 112, "3", "amber"),
        ],
        "One edit in the tray, one on the desk",
      ),
      right: frame(
        areas,
        [
          card("w", 56, 118, "v3", "amber"),
          card("d1", 158, 112, "v2", "mint"),
          card("c", 260, 84, "v1", "sky"),
        ],
        "MM  staged and modified again",
      ),
    },
  ],
};

/* 1.8 */
const album: PairScene = {
  title: "A labelled photo in an album",
  left: "Photo album",
  right: "Commit",
  steps: [
    {
      label: "Snapshot",
      note: "The photograph captures the whole project state at one moment.",
      left: frame(
        [place("album", 90, 120, "Album")],
        [sheet("p", 74, 116, "1", "sky")],
        "One photo of everything",
      ),
      right: frame(
        [place("cabinet", 90, 120, "Repository")],
        [card("p", 90, 82, "tree", "sky")],
        "The tree is the snapshot",
      ),
    },
    {
      label: "Label",
      note: "The label describes the photo: who, when and why.",
      left: frame(
        [place("album", 90, 120, "Album")],
        [sheet("p", 74, 116, "1", "sky"), card("l", 90, 72, "Asha, 1 May: pipeline", "amber")],
        "The label describes it",
      ),
      right: frame(
        [place("cabinet", 90, 120, "Repository")],
        [card("p", 90, 82, "tree", "sky"), card("l", 90, 58, "author, time, message", "amber")],
        "Metadata describes the commit",
      ),
    },
    {
      label: "ID",
      note: "The ID identifies this specific record. Git calculates it from the commit object.",
      left: frame(
        [place("album", 90, 120, "Album")],
        [
          sheet("p", 74, 116, "1", "sky"),
          card("l", 90, 72, "Asha, 1 May: pipeline", "amber"),
          card("i", 90, 50, "No. 001", "mint"),
        ],
        "Its number finds it again",
      ),
      right: frame(
        [place("cabinet", 90, 120, "Repository")],
        [
          card("p", 90, 82, "tree", "sky"),
          card("l", 90, 58, "author, time, message", "amber"),
          card("i", 228, 58, "2121dda", "mint"),
        ],
        "The hash identifies the commit",
      ),
    },
    {
      label: "Next record",
      note: "A new record does not replace the first one. In Git, the new commit also points to its parent.",
      left: frame(
        [place("album", 90, 120, "Album")],
        [
          sheet("p", 74, 116, "1", "sky"),
          sheet("q", 107, 116, "2", "violet"),
          card("i", 90, 72, "No. 001", "mint"),
          card("j", 190, 72, "No. 002", "mint"),
        ],
        "Two photos, two numbers",
      ),
      right: frame(
        [place("cabinet", 90, 120, "Repository")],
        [
          card("i", 62, 72, "2121dda", "mint"),
          card("arrow", 142, 72, "<- parent", "plain"),
          card("j", 222, 72, "b28b8e7", "mint"),
        ],
        "The new commit links to its parent",
      ),
    },
  ],
};

export const ANALOGIES = { library, notebook, camera, cabinet, tray, register, album };

import type { AccessGroup } from "@/features/access-groups";

export const accessGroups = [
  {
    name: "global",
    title: "Global access",
    parent: "",
    children: "desktop,server,test,windows-xp",
  },
  {
    name: "server",
    title: "Server machines",
    parent: "global",
    children: "",
  },
  {
    name: "desktop",
    title: "Desktop machines",
    parent: "global",
    children: "",
  },
  {
    name: "test",
    title: "test",
    parent: "global",
    children: "sub-test",
  },
  {
    name: "windows-xp",
    title: "Windows XP",
    parent: "global",
    children: "",
  },
  {
    name: "sub-test",
    title: "sub test",
    parent: "test",
    children: "sub-sub-test",
  },
  {
    name: "sub-sub-test",
    title: "sub sub test",
    parent: "sub-test",
    children: "",
  },
] as const satisfies AccessGroup[];

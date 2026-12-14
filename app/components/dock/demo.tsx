"use client";

import { Dock } from "@/components/dock";
import {
  CalendarIcon,
  HomeIcon,
  MailIcon,
  MusicIcon,
  NotesIcon,
  PhotosIcon,
  SearchIcon,
  SettingsIcon,
} from "./icons";

export function DockDemo() {
  return (
    <div className="flex flex-col items-center gap-6 pt-16">
      <Dock.Root aria-label="Apps">
        <Dock.Item label="Home" href="#home" active>
          <HomeIcon />
        </Dock.Item>
        <Dock.Item label="Search">
          <SearchIcon />
        </Dock.Item>
        <Dock.Item label="Mail">
          <MailIcon />
        </Dock.Item>
        <Dock.Item label="Calendar">
          <CalendarIcon />
        </Dock.Item>
        <Dock.Item label="Notes">
          <NotesIcon />
        </Dock.Item>
        <Dock.Item label="Photos">
          <PhotosIcon />
        </Dock.Item>
        <Dock.Item label="Music">
          <MusicIcon />
        </Dock.Item>
        <Dock.Item label="Settings">
          <SettingsIcon />
        </Dock.Item>
      </Dock.Root>
      <p className="text-sm text-su-muted">Move the pointer along the dock, or Tab through it.</p>
    </div>
  );
}

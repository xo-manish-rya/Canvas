"use client";

import { HexColorPicker } from "react-colorful";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode; // Add this
}

export function ColorPicker({ value, onChange, children }: ColorPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-auto p-3">
        <HexColorPicker color={value} onChange={onChange} />
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs font-mono text-muted-foreground">HEX</span>
          <Input
            maxLength={7}
            className="h-8"
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

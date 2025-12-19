"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TimePickerProps {
  value: string; // формат "HH:mm"
  onChange: (value: string) => void;
  id?: string;
  required?: boolean;
}

export function TimePicker({ value, onChange, id, required }: TimePickerProps) {
  const [hours, setHours] = React.useState<string>("09");
  const [minutes, setMinutes] = React.useState<string>("00");

  React.useEffect(() => {
    if (value) {
      const [h, m] = value.split(":");
      setHours(h || "09");
      setMinutes(m || "00");
    }
  }, [value]);

  const handleHoursChange = (newHours: string) => {
    setHours(newHours);
    onChange(`${newHours.padStart(2, "0")}:${minutes.padStart(2, "0")}`);
  };

  const handleMinutesChange = (newMinutes: string) => {
    setMinutes(newMinutes);
    onChange(`${hours.padStart(2, "0")}:${newMinutes.padStart(2, "0")}`);
  };

  const hoursOptions = Array.from({ length: 24 }, (_, i) =>
    i.toString().padStart(2, "0")
  );
  const minutesOptions = Array.from({ length: 60 }, (_, i) =>
    i.toString().padStart(2, "0")
  );

  return (
    <div className="flex gap-2 items-center">
      <Select value={hours} onValueChange={handleHoursChange} required={required}>
        <SelectTrigger className="w-[80px]">
          <SelectValue placeholder="Час" />
        </SelectTrigger>
        <SelectContent>
          {hoursOptions.map((hour) => (
            <SelectItem key={hour} value={hour}>
              {hour}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="text-lg font-semibold">:</span>
      <Select
        value={minutes}
        onValueChange={handleMinutesChange}
        required={required}
      >
        <SelectTrigger className="w-[80px]">
          <SelectValue placeholder="Мин" />
        </SelectTrigger>
        <SelectContent>
          {minutesOptions.map((minute) => (
            <SelectItem key={minute} value={minute}>
              {minute}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}


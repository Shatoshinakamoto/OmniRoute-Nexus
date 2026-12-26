"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import Button from "@/shared/components/Button";
import Input from "@/shared/components/Input";
import {
  setDisplayTimeZone,
  useDisplayTimeZonePreference,
} from "@/shared/hooks/useDisplayTimeZone";
import { TIME_ZONE_CHOICES } from "@/shared/utils/inputChoices";

function TimeZoneForm({ preference }: { preference: string }) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const [draft, setDraft] = useState(preference);
  const [invalid, setInvalid] = useState(false);

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = setDisplayTimeZone(draft.trim());
    if (saved === undefined) {
      setInvalid(true);
      return;
    }
    setDraft(saved);
    setInvalid(false);
  };

  return (
    <form className="flex flex-wrap items-start gap-3 border-t border-border pt-4" onSubmit={save}>
      <Input
        label={t("displayTimeZone")}
        hint={t("displayTimeZoneDescription")}
        placeholder={t("displayTimeZoneAutomatic")}
        error={invalid ? t("displayTimeZoneInvalid") : undefined}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setInvalid(false);
        }}
        choices={TIME_ZONE_CHOICES}
        maxLength={80}
        className="min-w-48 flex-1"
      />
      <Button type="submit" className="mt-6" disabled={draft === preference}>
        {tc("save")}
      </Button>
    </form>
  );
}

export default function DisplayTimeZoneSetting() {
  const { preference } = useDisplayTimeZonePreference();
  return <TimeZoneForm key={preference} preference={preference} />;
}

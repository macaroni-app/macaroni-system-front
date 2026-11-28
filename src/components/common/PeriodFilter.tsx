import { useState } from "react";
import { ChevronDownIcon } from "@chakra-ui/icons";
import {
  Box, Button, Flex, FormControl, FormLabel, Input, Popover, PopoverBody,
  PopoverContent, PopoverTrigger, Portal, Stack, Text, useBreakpointValue, useDisclosure,
} from "@chakra-ui/react";
import { format, subDays, parseISO } from "date-fns";

type Period = { startDate: string; endDate: string };

export default function PeriodFilter({ label, today, value, onChange }: {
  label: string; today: string; value?: Period; onChange: (period: Period) => void;
}) {
  const compact = useBreakpointValue({ base: true, md: false });
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editing, setEditing] = useState(false);
  const dates = value ?? { startDate: today, endDate: today };
  const [draft, setDraft] = useState(dates);
  const daysAgo = (days: number) => format(subDays(parseISO(today), days), "yyyy-MM-dd");
  const yesterday = daysAgo(1);
  const presets = [
    { label: "Hoy", startDate: today, endDate: today },
    { label: "Ayer", startDate: yesterday, endDate: yesterday },
    { label: "Últimos 7 días", startDate: daysAgo(6), endDate: today },
  ];
  const active = presets.find(p => p.startDate === value?.startDate && p.endDate === value?.endDate);
  const rangeText = [...new Set([dates.startDate, dates.endDate])]
    .map(date => format(parseISO(date), "dd/MM/yy")).join(" – ");
  const triggerText = value && !active ? rangeText : compact
    ? (active?.label === "Últimos 7 días" ? active.label : "Más fechas") : "Personalizar";
  const apply = ({ startDate, endDate }: Period) => {
    onChange({ startDate, endDate });
    onClose();
  };
  return (
    <Flex className="period-filter" role="group" aria-label={label} gap={1} wrap="wrap">
      {presets.slice(0, compact ? 2 : 3).map(preset => (
        <Button key={preset.label} size="sm" variant="ghost" aria-pressed={active === preset}
          bg={active === preset ? "appAccentSoft" : undefined} color={active === preset ? "appAccent" : undefined}
          onClick={() => apply(preset)}>{preset.label}</Button>
      ))}
      <Popover placement="bottom-end" isOpen={isOpen} onClose={onClose} onOpen={() => {
        setDraft(dates);
        setEditing(!compact);
        onOpen();
      }}>
        <PopoverTrigger>
          <Button size="sm" variant="outline" rightIcon={<ChevronDownIcon />}
            color={(value && !active) || (compact && active === presets[2]) ? "appAccent" : undefined}>{triggerText}</Button>
        </PopoverTrigger>
        <Portal><PopoverContent width="min(19rem, calc(100vw - 24px))">
          <PopoverBody p={3}>
            {editing ? (
              <Box as="form" onSubmit={event => {
                event.preventDefault();
                if (draft.startDate && draft.endDate && draft.endDate >= draft.startDate) apply(draft);
              }}>
                <Stack spacing={3}>
                  <Text fontWeight="semibold">Rango personalizado</Text>
                  <FormControl isRequired>
                    <FormLabel htmlFor="period-from">Desde</FormLabel>
                    <Input id="period-from" type="date" value={draft.startDate}
                      onChange={e => setDraft({ ...draft, startDate: e.target.value })} />
                  </FormControl>
                  <FormControl isRequired>
                    <FormLabel htmlFor="period-until">Hasta</FormLabel>
                    <Input id="period-until" type="date" min={draft.startDate} value={draft.endDate}
                      onChange={e => setDraft({ ...draft, endDate: e.target.value })} />
                  </FormControl>
                  <Button type="submit" size="sm" colorScheme="purple">Aplicar rango</Button>
                </Stack>
              </Box>
            ) : (
              <Stack>
                <Button size="sm" variant="ghost" onClick={() => apply(presets[2])}>Últimos 7 días</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>Personalizar</Button>
              </Stack>
            )}
          </PopoverBody>
        </PopoverContent></Portal>
      </Popover>
    </Flex>
  );
}

const timeToMinutes = (time: string): number => {
  if (!time) {
    return 0;
  }

  const [hours, minutes] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
};

export const minutesToTime = (
  totalMinutes: number,
): string => {
  const safeMinutes = Math.max(
    0,
    totalMinutes,
  );

  const hours = Math.floor(
    safeMinutes / 60,
  );

  const minutes = safeMinutes % 60;

  return `${String(hours).padStart(
    2,
    "0",
  )}:${String(minutes).padStart(2, "0")}`;
};

export const timeToTotalMinutes = (
  time: string,
): number => {
  return timeToMinutes(time);
};

export const calculateOT = (
  punchIn: string,
  punchOut: string,
  normalShiftMinutes = 8 * 60,
): string => {
  if (!punchIn || !punchOut) {
    return "00:00";
  }

  const startMinutes =
    timeToMinutes(punchIn);

  let endMinutes =
    timeToMinutes(punchOut);

  if (endMinutes < startMinutes) {
    endMinutes += 24 * 60;
  }

  const workedMinutes =
    endMinutes - startMinutes;

  const overtimeMinutes = Math.max(
    workedMinutes - normalShiftMinutes,
    0,
  );

  return minutesToTime(overtimeMinutes);
};
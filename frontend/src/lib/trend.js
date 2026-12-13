const average = (list) =>
  list.reduce((sum, value) => sum + value, 0) / list.length;

export function describeTrend(
  values,
  { relative = true, threshold = 0.03 } = {},
) {
  const points = values.filter((value) => value != null);
  if (points.length < 2) return null;
  const size = Math.max(1, Math.floor(points.length / 3));
  const start = average(points.slice(0, size));
  const end = average(points.slice(-size));
  const change = relative ? (start ? (end - start) / start : 0) : end - start;
  let direction = "steady";
  if (change >= threshold) direction = "rising";
  if (change <= -threshold) direction = "falling";
  return { direction, start, end };
}

export function trendSentence(trend, format) {
  if (!trend) return "";
  if (trend.direction === "steady") {
    return `Steady at about ${format(trend.end)}.`;
  }
  const word = trend.direction === "rising" ? "Rising" : "Falling";
  return `${word}, from about ${format(trend.start)} to ${format(trend.end)}.`;
}

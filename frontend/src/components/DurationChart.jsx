import { useMemo } from "react";
import PropTypes from "prop-types";
import { formatDay, formatDuration } from "../lib/format.js";
import { describeTrend, trendSentence } from "../lib/trend.js";
import LineChart from "./LineChart.jsx";

export default function DurationChart({ daily }) {
  const labels = useMemo(() => daily.map((d) => formatDay(d.day)), [daily]);
  const values = useMemo(() => daily.map((d) => d.avgDuration), [daily]);
  const summary = trendSentence(describeTrend(values), formatDuration);
  return (
    <LineChart
      title="Average build duration per day"
      labels={labels}
      values={values}
      formatValue={formatDuration}
      summary={summary && `Build time: ${summary}`}
    />
  );
}

DurationChart.propTypes = {
  daily: PropTypes.arrayOf(
    PropTypes.shape({
      day: PropTypes.string.isRequired,
      avgDuration: PropTypes.number,
    }),
  ).isRequired,
};
